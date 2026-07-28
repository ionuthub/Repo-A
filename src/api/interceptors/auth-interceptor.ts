import type { RequestInterceptor } from "./types";

export const authInterceptor: RequestInterceptor = (request) => ({
  ...request,
  headers: {
    ...request.headers,
    authorization: "Bearer warehouse-console-session",
  },
});
