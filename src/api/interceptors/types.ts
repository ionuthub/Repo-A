import type { ApiRequest } from "../../types/domain";

export type RequestInterceptor = (
  request: ApiRequest,
) => ApiRequest | Promise<ApiRequest>;
