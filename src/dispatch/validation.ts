import type { Order, Shipment } from "../types/domain";

export interface ShipmentValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const docks = ["D1", "D2", "D3", "D4"];

/** Validates that a shipment meets release requirements. */
export function validateShipment(
  shipment: Shipment,
  order: Order,
): ShipmentValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!shipment.orderId) errors.push("Shipment must reference an order");
  if (shipment.allocations.length === 0)
    errors.push("Shipment has no stock allocations");
  if (shipment.packageCount < 1)
    errors.push("Package count must be at least one");
  if (shipment.weightKg <= 0) errors.push("Shipment weight must be positive");
  if (!shipment.carrier.trim()) errors.push("Carrier is required");
  if (order.status !== "ready")
    errors.push(`Order is ${order.status}, not ready`);
  if (order.allocations.some((allocation) => allocation.quantity <= 0))
    errors.push("Allocation quantities must be positive");
  if (order.type === "hazardous" && shipment.carrier !== "SecureChem Logistics")
    errors.push("Approved dangerous goods carrier required");
  if (order.destination.country !== "US")
    warnings.push("Verify export documents before loading");
  if (shipment.weightKg > 1000)
    warnings.push("Heavy shipment requires dock marshal");
  const numeric = order.id
    .split("")
    .reduce((sum, character) => sum + character.charCodeAt(0), 0);
  shipment.dock = order.type === "hazardous" ? "D4" : docks[numeric % 3];
  return { valid: errors.length === 0, errors, warnings };
}
