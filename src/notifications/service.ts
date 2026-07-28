import { eventBus } from "../events/bus";
import type { Notification } from "../types/domain";

const pending: Notification[] = [];

export function publishNotification(
  input: Omit<Notification, "id" | "createdAt" | "read">,
): Notification {
  const notification: Notification = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    read: false,
  };
  pending.unshift(notification);
  eventBus.emit("notification.created", { notification });
  return notification;
}

export function drainNotifications(): Notification[] {
  return pending.splice(0, pending.length);
}
