import { describe, expect, it } from "vitest";
import { pricingStrategyFor } from "../config/zoneRules";
import { calculateLegacyPrice } from "../pricing/legacyPricing";
import { calculateOrderPrice } from "../pricing/pricing";
import { seedOrders } from "../data/seedData";

describe("order pricing", () => {
  it("selects legacy pricing for bulk through configuration", () => {
    const bulk = seedOrders.find((order) => order.type === "bulk")!;
    expect(pricingStrategyFor(bulk)).toBe("legacy");
    expect(calculateOrderPrice(bulk)).toBe(calculateLegacyPrice(bulk));
  });

  it("adds current handling charges for standard work", () => {
    const order = structuredClone(
      seedOrders.find((candidate) => candidate.type === "standard")!,
    );
    const subtotal = order.lines.reduce(
      (sum, line) => sum + line.quantity * line.unitPrice,
      0,
    );
    expect(calculateOrderPrice(order)).toBeGreaterThan(subtotal);
  });

  it("adds a dangerous goods surcharge", () => {
    const order = structuredClone(
      seedOrders.find((candidate) => candidate.type === "hazardous")!,
    );
    const subtotal = order.lines.reduce(
      (sum, line) => sum + line.quantity * line.unitPrice,
      0,
    );
    expect(calculateOrderPrice(order)).toBeGreaterThan(subtotal + 64);
  });
});
