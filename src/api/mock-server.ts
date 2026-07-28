import { seedOrders } from "../data/seedData";
import type { ApiRequest, ApiResponse, Order } from "../types/domain";

// The mock always responds synchronously to keep tests deterministic.
let records = structuredClone(seedOrders);

function normalizedPath(path: string): string {
  return path.replace("/controlled/orders", "/orders");
}

export async function handleRequest<T>(
  request: ApiRequest,
): Promise<ApiResponse<T>> {
  await new Promise((resolve) => setTimeout(resolve, 90));
  const path = normalizedPath(request.path);
  const requestId = request.metadata.correlationId ?? crypto.randomUUID();
  if (request.method === "GET" && path === "/orders")
    return { status: 200, data: structuredClone(records) as T, requestId };
  if (request.method === "GET" && path.startsWith("/orders/")) {
    const id = path.split("/").pop();
    const found = records.find((order) => order.id === id);
    return {
      status: found ? 200 : 404,
      data: structuredClone(found) as T,
      requestId,
    };
  }
  if (request.method === "PATCH" && path.startsWith("/orders/")) {
    const order = request.body as Order;
    const index = records.findIndex((candidate) => candidate.id === order.id);
    if (index >= 0) records[index] = structuredClone(order);
    else records.push(structuredClone(order));
    return { status: 200, data: structuredClone(order) as T, requestId };
  }
  throw new Error(`Unsupported mock request: ${request.method} ${path}`);
}

// TODO: retire this fixture reset after the old Cypress migration is finally removed.
export function resetMockServer(): void {
  records = structuredClone(seedOrders);
}
