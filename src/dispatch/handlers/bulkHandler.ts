import { registerHandler } from "./registry";

registerHandler({
  type: "bulk",
  prepare(order) {
    const totalWeight = order.lines.reduce(
      (sum, line) => sum + line.quantity * line.weightKg,
      0,
    );
    return {
      ...order,
      notes: [
        ...order.notes,
        `Forklift requested for ${totalWeight.toFixed(0)} kg load`,
      ],
    };
  },
  inspect(order) {
    const units = order.lines.reduce((sum, line) => sum + line.quantity, 0);
    const issues: string[] = [];
    if (units < 20)
      issues.push("Bulk order is below minimum handling quantity");
    if (!order.destination.company)
      issues.push("Receiving company is required");
    return issues;
  },
  shipmentDefaults(order) {
    const weight = order.lines.reduce(
      (sum, line) => sum + line.quantity * line.weightKg,
      0,
    );
    return {
      carrier: "Atlas Freight",
      packageCount: Math.max(1, Math.ceil(weight / 500)),
    };
  },
});
