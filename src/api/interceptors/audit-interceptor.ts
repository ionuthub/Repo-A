import type { RequestInterceptor } from "./types";

export const auditInterceptor: RequestInterceptor = (request) => ({
  ...request,
  headers: { ...request.headers, "x-requested-at": new Date().toISOString() },
  metadata: {
    ...request.metadata,
    source: "dispatch-console",
    correlationId: crypto.randomUUID(),
  },
});
