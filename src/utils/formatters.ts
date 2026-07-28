import { format, formatDistanceToNow, isPast } from "date-fns";
import type { Order, OrderStatus } from "../types/domain";

export function money(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

export function quantity(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function compactDate(value: string): string {
  return format(new Date(value), "MMM d, HH:mm");
}

export function relativeDue(value: string): string {
  const date = new Date(value);
  const distance = formatDistanceToNow(date, { addSuffix: true });
  return isPast(date)
    ? `Overdue ${distance.replace(" ago", "")}`
    : `Due ${distance}`;
}

export function orderUnits(order: Order): number {
  return order.lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function orderWeight(order: Order): number {
  return order.lines.reduce(
    (sum, line) => sum + line.quantity * line.weightKg,
    0,
  );
}

export function statusLabel(status: OrderStatus): string {
  return {
    incoming: "Incoming",
    allocated: "Allocated",
    picking: "Picking",
    ready: "Ready",
    released: "Released",
    held: "On hold",
  }[status];
}
