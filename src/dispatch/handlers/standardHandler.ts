import type { Order } from "../../types/domain";
import { registerHandler } from "./registry";

registerHandler({
  type: "standard",
  prepare(order) {
    return { ...order, notes: [...order.notes, "Standard pick wave assigned"] };
  },
  inspect(order) {
    const issues: string[] = [];
    if (order.lines.length === 0) issues.push("Order contains no lines");
    if (order.lines.some((line) => line.quantity > 100))
      issues.push("Large line requires supervisor check");
    return issues;
  },
  shipmentDefaults(order) {
    const units = order.lines.reduce((sum, line) => sum + line.quantity, 0);
    return {
      carrier: "Northline Ground",
      packageCount: Math.max(1, Math.ceil(units / 12)),
    };
  },
});
