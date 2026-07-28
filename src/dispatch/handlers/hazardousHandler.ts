import { registerHandler } from "./registry";

registerHandler({
  type: "hazardous",
  prepare(order) {
    return {
      ...order,
      notes: [...order.notes, "Dangerous goods paperwork required"],
      priority: "urgent",
    };
  },
  inspect(order) {
    const issues: string[] = [];
    if (!order.lines.some((line) => line.hazardous))
      issues.push("Hazardous order has no regulated line");
    if (order.destination.country !== "US")
      issues.push("International dangerous goods review required");
    return issues;
  },
  shipmentDefaults(order) {
    const units = order.lines.reduce((sum, line) => sum + line.quantity, 0);
    return {
      carrier: "SecureChem Logistics",
      packageCount: Math.max(1, Math.ceil(units / 4)),
    };
  },
});
