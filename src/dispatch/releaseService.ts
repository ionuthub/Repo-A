import { eventBus } from "../events/bus";
import { applyStockReservation } from "../stock/reservation";
import { commitReleasedStock } from "../stock/stockService";
import type { Order, ReleaseResult, Shipment, Zone } from "../types/domain";
import { getHandler } from "./handlers/registry";
import { validateShipment } from "./validation";

export interface ReleasedBundle extends ReleaseResult {
  zones: Zone[];
}

export async function releaseShipment(
  order: Order,
  zones: Zone[],
  actor: string,
): Promise<ReleasedBundle> {
  const handler = await getHandler(order.type);
  const defaults = handler.shipmentDefaults(order);
  const weightKg = order.lines.reduce(
    (sum, line) => sum + line.quantity * line.weightKg,
    0,
  );
  const shipment: Shipment = {
    id: `SHP-${order.id.replace("ORD-", "")}`,
    orderId: order.id,
    allocations: structuredClone(order.allocations),
    carrier: order.carrier ?? defaults.carrier,
    packageCount: defaults.packageCount,
    weightKg,
  };
  const reservation = applyStockReservation(order, order.allocations, zones);
  if (reservation.shortages.length)
    throw new Error(reservation.shortages.join("; "));
  shipment.allocations = reservation.allocations;
  const validation = validateShipment(shipment, order);
  if (!validation.valid) throw new Error(validation.errors.join("; "));
  shipment.releasedAt = new Date().toISOString();
  const releasedOrder: Order = {
    ...order,
    status: "released",
    assignedDock: shipment.dock,
    carrier: shipment.carrier,
    trackingNumber: `${shipment.carrier.slice(0, 3).toUpperCase()}${Date.now().toString().slice(-9)}`,
  };
  const log = {
    id: `LOG-${Date.now()}`,
    timestamp: shipment.releasedAt,
    orderId: order.id,
    action: "released" as const,
    actor,
    detail: `${shipment.packageCount} package(s) released via ${shipment.carrier} at ${shipment.dock}`,
  };
  const committedZones = commitReleasedStock(
    reservation.zones,
    shipment.allocations,
  );
  eventBus.emit("shipment.released", { order: releasedOrder, shipment });
  return { order: releasedOrder, shipment, log, zones: committedZones };
}
