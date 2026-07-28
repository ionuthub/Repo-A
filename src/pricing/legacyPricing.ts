import type { Order } from "../types/domain";

export function calculateLegacyPrice(order: Order): number {
  const subtotal = order.lines.reduce(
    (sum, line) => sum + line.quantity * line.unitPrice,
    0,
  );
  const pallets = Math.max(
    1,
    Math.ceil(
      order.lines.reduce(
        (sum, line) => sum + line.quantity * line.weightKg,
        0,
      ) / 500,
    ),
  );
  const handling = pallets * 18.5;
  const volumeDiscount =
    subtotal > 5000 ? subtotal * 0.075 : subtotal > 2000 ? subtotal * 0.04 : 0;
  return Number((subtotal + handling - volumeDiscount).toFixed(2));
}
