import { differenceInMinutes } from "date-fns";
import { registerHandler } from "./registry";

registerHandler({
  type: "express",
  prepare(order) {
    return {
      ...order,
      priority: "critical",
      notes: [...order.notes, "Moved to express pick lane"],
    };
  },
  inspect(order) {
    const minutes = differenceInMinutes(new Date(order.dueAt), new Date());
    return minutes < 0
      ? ["Express service window has elapsed"]
      : minutes < 90
        ? ["Less than 90 minutes remain"]
        : [];
  },
  shipmentDefaults(order) {
    const weight = order.lines.reduce(
      (sum, line) => sum + line.quantity * line.weightKg,
      0,
    );
    return {
      carrier: "Apex Priority",
      packageCount: Math.max(1, Math.ceil(weight / 20)),
    };
  },
});
