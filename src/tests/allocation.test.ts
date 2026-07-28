import { describe, expect, it } from "vitest";
import { allocateOrder } from "../dispatch/allocator";
import { seedOrders, seedZones } from "../data/seedData";

describe("allocation", () => {
  it("allocates express goods from preferred zones", async () => {
    const order = structuredClone(
      seedOrders.find(
        (candidate) =>
          candidate.type === "express" &&
          candidate.lines.every((line) => line.temperature === "ambient"),
      )!,
    );
    const result = await allocateOrder(order, structuredClone(seedZones));
    expect(result.order.status).toBe("allocated");
    expect(result.order.allocations.length).toBeGreaterThan(0);
    expect(result.order.allocations[0].zoneId).toBe("ZB-02");
  });

  it("keeps hazardous stock in the secure zone", async () => {
    const order = structuredClone(
      seedOrders.find((candidate) => candidate.type === "hazardous")!,
    );
    const result = await allocateOrder(order, structuredClone(seedZones));
    const controlled = result.order.allocations.filter(
      (allocation) => allocation.sku === "CL-900",
    );
    expect(
      controlled.every((allocation) => allocation.zoneId === "ZS-04"),
    ).toBe(true);
  });

  it("holds an order when inventory is unavailable", async () => {
    const order = structuredClone(seedOrders[1]);
    order.lines[0].quantity = 100_000;
    const result = await allocateOrder(order, structuredClone(seedZones));
    expect(result.order.status).toBe("held");
    expect(
      result.warnings.some((warning) => warning.includes("unallocated")),
    ).toBe(true);
  });
});
