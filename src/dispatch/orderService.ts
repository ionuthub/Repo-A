import { apiClient } from "../api/api-client";
import type { Order } from "../types/domain";

export function fetchOrders(): Promise<Order[]> {
  return apiClient
    .get<Order[]>("/orders")
    .then((response) => response.data)
    .then((orders) => orders.sort((a, b) => a.dueAt.localeCompare(b.dueAt)));
}

export function saveOrder(order: Order): Promise<Order> {
  return apiClient
    .patch<Order, Order>(`/orders/${order.id}`, order)
    .then((response) => response.data);
}

export function fetchOrder(id: string): Promise<Order | undefined> {
  return apiClient
    .get<Order>(`/orders/${id}`)
    .then((response) => (response.status === 404 ? undefined : response.data));
}
