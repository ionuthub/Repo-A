import { describe, expect, it } from "vitest";
import { applyStockReservation } from "../stock/reservation";
import { seedOrders, seedZones } from "../data/seedData";
import type { Allocation } from "../types/domain";

describe("stock reservations", () => {
  const order = structuredClone(seedOrders[1]);
  const request: Allocation = {
    lineId: order.lines[0].id,
    sku: "BX-100",
    zoneId: "ZA-01",
    quantity: 10,
    reservedAt: new Date().toISOString(),
    lotCode: "",
  };

  it("increments reserved stock and fills lot data", () => {
    const zones = structuredClone(seedZones);
    const before = zones[0].stock.find(
      (item) => item.sku === "BX-100",
    )!.reserved;
    const result = applyStockReservation(order, [request], zones);
    const after = result.zones[0].stock.find(
      (item) => item.sku === "BX-100",
    )!.reserved;
    expect(after).toBe(before + 10);
    expect(result.allocations[0].lotCode).toBe("BX2407A");
  });

  it("reports a shortage without creating negative availability", () => {
    const result = applyStockReservation(
      order,
      [{ ...request, quantity: 10_000 }],
      structuredClone(seedZones),
    );
    expect(result.shortages).toHaveLength(1);
    expect(result.allocations[0].quantity).toBeLessThan(10_000);
  });
});
