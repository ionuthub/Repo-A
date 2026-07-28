import { pricingStrategyFor } from "../config/zoneRules";
import type { Order } from "../types/domain";
import { calculateLegacyPrice } from "./legacyPricing";

export function calculateOrderPrice(order: Order): number {
  const strategy = pricingStrategyFor(order);
  if (strategy === "legacy") return calculateLegacyPrice(order);
  const subtotal = order.lines.reduce(
    (sum, line) => sum + line.quantity * line.unitPrice,
    0,
  );
  const weight = order.lines.reduce(
    (sum, line) => sum + line.quantity * line.weightKg,
    0,
  );
  const priorityFee =
    order.priority === "critical" ? 45 : order.priority === "urgent" ? 20 : 0;
  const handling = Math.max(7.5, weight * 0.11);
  const hazardousFee = order.lines.some((line) => line.hazardous) ? 65 : 0;
  return Number((subtotal + handling + priorityFee + hazardousFee).toFixed(2));
}
