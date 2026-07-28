import { applyStockReservation } from "../stock/reservation";
import type { Order, Zone } from "../types/domain";

export interface RevalidationResult {
  orders: Order[];
  zones: Zone[];
  changedOrderIds: string[];
}

export function revalidateReservations(
  orders: Order[],
  zones: Zone[],
): RevalidationResult {
  let workingZones = structuredClone(zones).map((zone) => ({
    ...zone,
    stock: zone.stock.map((item) => ({ ...item, reserved: 0 })),
  }));
  const changedOrderIds: string[] = [];
  const nextOrders = orders.map((order) => {
    if (!["allocated", "picking", "ready"].includes(order.status)) return order;
    const reservation = applyStockReservation(
      { ...order, allocations: [] },
      order.allocations,
      workingZones,
    );
    workingZones = reservation.zones;
    const requested = order.allocations.reduce(
      (sum, allocation) => sum + allocation.quantity,
      0,
    );
    const accepted = reservation.allocations.reduce(
      (sum, allocation) => sum + allocation.quantity,
      0,
    );
    if (requested === accepted && reservation.shortages.length === 0)
      return { ...order, allocations: reservation.allocations };
    changedOrderIds.push(order.id);
    return {
      ...order,
      allocations: reservation.allocations,
      status: "held" as const,
      notes: [
        ...order.notes,
        `Reservation revalidation found ${reservation.shortages.length} shortage(s)`,
      ],
    };
  });
  return { orders: nextOrders, zones: workingZones, changedOrderIds };
}

export function startRevalidationJob(
  read: () => { orders: Order[]; zones: Zone[] },
  write: (result: RevalidationResult) => void,
  intervalMs = 60_000,
): () => void {
  const timer = window.setInterval(
    () => write(revalidateReservations(read().orders, read().zones)),
    intervalMs,
  );
  return () => window.clearInterval(timer);
}
