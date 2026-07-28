import { scoreZone } from "../config/zoneRules";
import { eventBus } from "../events/bus";
import { calculateOrderPrice } from "../pricing/pricing";
import { applyStockReservation } from "../stock/reservation";
import type {
  Allocation,
  AllocationResult,
  Order,
  Zone,
} from "../types/domain";
import { getHandler } from "./handlers/registry";

export interface AllocationBundle extends AllocationResult {
  zones: Zone[];
}

export async function allocateOrder(
  input: Order,
  zones: Zone[],
): Promise<AllocationBundle> {
  const handler = await getHandler(input.type);
  const prepared = handler.prepare(structuredClone(input));
  const warnings = handler.inspect(prepared);
  const proposed: Allocation[] = [];

  for (const line of prepared.lines) {
    const candidates = zones
      .map((zone) => ({ zone, score: scoreZone(zone, prepared, line) }))
      .filter(
        ({ zone }) =>
          zone.active && zone.stock.some((item) => item.sku === line.sku),
      )
      .sort((left, right) => right.score - left.score);
    let remaining = line.quantity;
    for (const { zone } of candidates) {
      if (remaining <= 0) break;
      const item = zone.stock.find((candidate) => candidate.sku === line.sku);
      const available = item ? Math.max(0, item.onHand - item.reserved) : 0;
      const quantity = Math.min(remaining, available);
      if (quantity > 0 && item) {
        proposed.push({
          lineId: line.id,
          sku: line.sku,
          zoneId: zone.id,
          quantity,
          reservedAt: new Date().toISOString(),
          lotCode: item.lotCode,
        });
        remaining -= quantity;
      }
    }
    if (remaining > 0)
      warnings.push(`${line.sku} has ${remaining} unallocated units`);
  }

  // Reservations are finalized only when the truck is released.
  const reservation = applyStockReservation(prepared, proposed, zones);
  warnings.push(...reservation.shortages);
  const complete = prepared.lines.every(
    (line) =>
      reservation.allocations
        .filter((item) => item.lineId === line.id)
        .reduce((sum, item) => sum + item.quantity, 0) === line.quantity,
  );
  const order: Order = {
    ...prepared,
    allocations: reservation.allocations,
    status: complete ? "allocated" : "held",
    total: calculateOrderPrice(prepared),
  };
  if (complete) eventBus.emit("order.allocated", { order });
  return { order, zones: reservation.zones, warnings, total: order.total ?? 0 };
}
