import type { ApiRequest, ApiResponse } from "../types/domain";
import { applyInterceptors } from "./interceptors";
import { handleRequest } from "./mock-server";

async function request<TResponse, TBody = unknown>(
  path: string,
  method: ApiRequest["method"],
  body?: TBody,
): Promise<ApiResponse<TResponse>> {
  const initial: ApiRequest<TBody> = {
    path,
    method,
    body,
    headers: { accept: "application/json" },
    metadata: {},
  };
  const intercepted = await applyInterceptors(initial);
  return handleRequest<TResponse>(intercepted);
}

export const apiClient = {
  async get<T>(path: string): Promise<ApiResponse<T>> {
    return request<T>(path, "GET");
  },
  async post<TResponse, TBody>(
    path: string,
    body: TBody,
  ): Promise<ApiResponse<TResponse>> {
    return request<TResponse, TBody>(path, "POST", body);
  },
  async patch<TResponse, TBody>(
    path: string,
    body: TBody,
  ): Promise<ApiResponse<TResponse>> {
    return request<TResponse, TBody>(path, "PATCH", body);
  },
};
