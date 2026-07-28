import type { Allocation, Order, Zone } from "../types/domain";

export interface ReservationOutcome {
  zones: Zone[];
  allocations: Allocation[];
  shortages: string[];
}

export function applyStockReservation(
  order: Order,
  allocations: Allocation[],
  zones: Zone[],
): ReservationOutcome {
  const nextZones = structuredClone(zones);
  const accepted: Allocation[] = [];
  const shortages: string[] = [];

  for (const requested of allocations) {
    const zone = nextZones.find(
      (candidate) => candidate.id === requested.zoneId,
    );
    const item = zone?.stock.find(
      (candidate) => candidate.sku === requested.sku,
    );
    const alreadyReserved = order.allocations
      .filter(
        (allocation) =>
          allocation.sku === requested.sku &&
          allocation.zoneId === requested.zoneId,
      )
      .reduce((sum, allocation) => sum + allocation.quantity, 0);
    const available = item ? item.onHand - item.reserved + alreadyReserved : 0;
    const quantity = Math.min(requested.quantity, Math.max(0, available));
    if (!item || quantity < requested.quantity) {
      shortages.push(
        `${requested.sku} is short by ${requested.quantity - quantity} in ${requested.zoneId}`,
      );
    }
    if (item && quantity > 0) {
      item.reserved = Math.max(0, item.reserved - alreadyReserved) + quantity;
      accepted.push({ ...requested, quantity, lotCode: item.lotCode });
    }
  }
  return { zones: nextZones, allocations: accepted, shortages };
}
