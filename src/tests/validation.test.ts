import { describe, expect, it } from "vitest";
import { validateShipment } from "../dispatch/validation";
import { seedOrders } from "../data/seedData";
import type { Shipment } from "../types/domain";

function shipment(orderId: string): Shipment {
  return {
    id: "SHP-TEST",
    orderId,
    allocations: [
      {
        lineId: "L1",
        sku: "BX-100",
        zoneId: "ZA-01",
        quantity: 1,
        reservedAt: new Date().toISOString(),
        lotCode: "LOT",
      },
    ],
    carrier: "Northline Ground",
    packageCount: 1,
    weightKg: 2,
  };
}

describe("shipment validation", () => {
  it("accepts a complete ready shipment and assigns a dock", () => {
    const order = {
      ...structuredClone(seedOrders[1]),
      status: "ready" as const,
    };
    order.allocations = shipment(order.id).allocations;
    const candidate = shipment(order.id);
    const result = validateShipment(candidate, order);
    expect(result.valid).toBe(true);
    expect(candidate.dock).toMatch(/^D[1-3]$/);
  });

  it("requires dangerous goods routing", () => {
    const order = {
      ...structuredClone(
        seedOrders.find((candidate) => candidate.type === "hazardous")!,
      ),
      status: "ready" as const,
    };
    order.allocations = shipment(order.id).allocations;
    const candidate = shipment(order.id);
    const result = validateShipment(candidate, order);
    expect(result.valid).toBe(false);
    expect(result.errors.join(" ")).toContain("dangerous goods carrier");
    expect(candidate.dock).toBe("D4");
  });
});
