import type { ApiRequest } from "../../types/domain";
import { auditInterceptor } from "./audit-interceptor";
import { authInterceptor } from "./auth-interceptor";
import { hazardousInterceptor } from "./hazardous-interceptor";
import type { RequestInterceptor } from "./types";

const interceptors: RequestInterceptor[] = [
  authInterceptor,
  auditInterceptor,
  hazardousInterceptor,
];

export async function applyInterceptors(
  request: ApiRequest,
): Promise<ApiRequest> {
  let current = request;
  for (const interceptor of interceptors) current = await interceptor(current);
  return current;
}
