import type { Notification, Order, Shipment } from "../types/domain";

export interface WarehouseEvents {
  "order.allocated": { order: Order };
  "shipment.released": { order: Order; shipment: Shipment };
  "stock.low": { sku: string; zoneId: string; available: number };
  "notification.created": { notification: Notification };
}

type EventName = keyof WarehouseEvents;
type Listener<K extends EventName> = (payload: WarehouseEvents[K]) => void;

class EventBus {
  private listeners = new Map<EventName, Set<(payload: never) => void>>();

  on<K extends EventName>(event: K, listener: Listener<K>): () => void {
    const collection = this.listeners.get(event) ?? new Set();
    collection.add(listener as (payload: never) => void);
    this.listeners.set(event, collection);
    return () => collection.delete(listener as (payload: never) => void);
  }

  emit<K extends EventName>(event: K, payload: WarehouseEvents[K]): void {
    this.listeners
      .get(event)
      ?.forEach((listener) => listener(payload as never));
  }

  clear(): void {
    this.listeners.clear();
  }
}

export const eventBus = new EventBus();
