import type { Order } from "../../types/domain";
import type { RequestInterceptor } from "./types";

export const hazardousInterceptor: RequestInterceptor = (request) => {
  const body = request.body as Partial<Order> | undefined;
  if (body?.type !== "hazardous") return request;
  return {
    ...request,
    path: request.path.replace("/orders", "/controlled/orders"),
    headers: { ...request.headers, "x-controlled-load": "true" },
    metadata: { ...request.metadata, routing: "dangerous-goods" },
  };
};
