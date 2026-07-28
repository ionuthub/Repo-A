export type OrderType = "standard" | "express" | "bulk" | "hazardous";
export type OrderStatus =
  | "incoming"
  | "allocated"
  | "picking"
  | "ready"
  | "released"
  | "held";
export type Priority = "routine" | "urgent" | "critical";
export type TemperatureBand = "ambient" | "chilled" | "frozen";

export interface Address {
  company: string;
  contact: string;
  line1: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
}

export interface OrderLine {
  id: string;
  sku: string;
  description: string;
  quantity: number;
  unitPrice: number;
  weightKg: number;
  temperature: TemperatureBand;
  hazardous: boolean;
}

export interface Allocation {
  lineId: string;
  sku: string;
  zoneId: string;
  quantity: number;
  reservedAt: string;
  lotCode: string;
}

export interface Order {
  id: string;
  customerReference: string;
  customerName: string;
  type: OrderType;
  status: OrderStatus;
  priority: Priority;
  createdAt: string;
  dueAt: string;
  destination: Address;
  lines: OrderLine[];
  allocations: Allocation[];
  notes: string[];
  assignedDock?: string;
  carrier?: string;
  trackingNumber?: string;
  total?: number;
}

export interface StockItem {
  sku: string;
  description: string;
  onHand: number;
  reserved: number;
  reorderPoint: number;
  lotCode: string;
  expiresAt?: string;
}

export interface Zone {
  id: string;
  name: string;
  kind: "general" | "fast-pick" | "bulk" | "secure" | "cold" | "staging";
  capacity: number;
  active: boolean;
  temperature: TemperatureBand;
  stock: StockItem[];
}

export interface Shipment {
  id: string;
  orderId: string;
  allocations: Allocation[];
  dock?: string;
  carrier: string;
  packageCount: number;
  weightKg: number;
  releasedAt?: string;
}

export interface DispatchLogEntry {
  id: string;
  timestamp: string;
  orderId: string;
  action:
    | "received"
    | "allocated"
    | "revalidated"
    | "held"
    | "released"
    | "note";
  actor: string;
  detail: string;
}

export interface Notification {
  id: string;
  createdAt: string;
  level: "info" | "success" | "warning" | "error";
  title: string;
  message: string;
  read: boolean;
}

export interface AllocationResult {
  order: Order;
  warnings: string[];
  total: number;
}

export interface ReleaseResult {
  order: Order;
  shipment: Shipment;
  log: DispatchLogEntry;
}

export interface ApiRequest<T = unknown> {
  path: string;
  method: "GET" | "POST" | "PATCH" | "DELETE";
  headers: Record<string, string>;
  body?: T;
  metadata: Record<string, string>;
}

export interface ApiResponse<T> {
  status: number;
  data: T;
  requestId: string;
}
