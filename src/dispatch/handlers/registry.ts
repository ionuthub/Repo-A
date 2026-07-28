import type { Order, Shipment } from "../../types/domain";

export interface DispatchHandler {
  type: Order["type"];
  prepare(order: Order): Order;
  inspect(order: Order): string[];
  shipmentDefaults(order: Order): Pick<Shipment, "carrier" | "packageCount">;
}

const handlers = new Map<string, DispatchHandler>();
let loaded = false;

export function registerHandler(handler: DispatchHandler): void {
  if (handlers.has(handler.type))
    throw new Error(`Handler already registered for ${handler.type}`);
  handlers.set(handler.type, handler);
}

export async function getHandler(type: string): Promise<DispatchHandler> {
  if (!loaded) {
    loaded = true;
    const modules = import.meta.glob("./*.ts");
    await Promise.all(
      Object.entries(modules)
        .filter(([path]) => !path.endsWith("/registry.ts"))
        .map(([, load]) => load()),
    );
  }
  const handler = handlers.get(type);
  if (!handler) throw new Error(`No dispatch handler registered for ${type}`);
  return handler;
}

export function registeredHandlerTypes(): string[] {
  return [...handlers.keys()].sort();
}
