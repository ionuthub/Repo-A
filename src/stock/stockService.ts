import { eventBus } from "../events/bus";
import type { Allocation, Zone } from "../types/domain";

const lowStockSignals: string[] = [];

eventBus.on("stock.low", ({ sku, zoneId, available }) => {
  lowStockSignals.unshift(`${sku} in ${zoneId}: ${available} available`);
  if (lowStockSignals.length > 20) lowStockSignals.pop();
});

export function availableStock(zone: Zone, sku: string): number {
  const item = zone.stock.find((candidate) => candidate.sku === sku);
  return item ? Math.max(0, item.onHand - item.reserved) : 0;
}

export function commitReleasedStock(
  zones: Zone[],
  allocations: Allocation[],
): Zone[] {
  const next = structuredClone(zones);
  for (const allocation of allocations) {
    const item = next
      .find((zone) => zone.id === allocation.zoneId)
      ?.stock.find((stock) => stock.sku === allocation.sku);
    if (!item) continue;
    item.onHand = Math.max(0, item.onHand - allocation.quantity);
    item.reserved = Math.max(0, item.reserved - allocation.quantity);
    const available = item.onHand - item.reserved;
    if (available <= item.reorderPoint)
      eventBus.emit("stock.low", {
        sku: item.sku,
        zoneId: allocation.zoneId,
        available,
      });
  }
  return next;
}

export function getLowStockSignals(): string[] {
  return [...lowStockSignals];
}
