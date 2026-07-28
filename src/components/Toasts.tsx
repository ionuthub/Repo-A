import clsx from "clsx";
import { useWarehouseStore } from "../store/useWarehouseStore";

export function Toasts() {
  const notifications = useWarehouseStore((state) => state.notifications);
  const dismiss = useWarehouseStore((state) => state.dismissNotification);
  if (!notifications.length) return null;
  return (
    <div className="toast-stack" aria-live="polite">
      {notifications.map((notification) => (
        <div
          className={clsx("toast", `toast-${notification.level}`)}
          key={notification.id}
        >
          <span className="toast-icon">
            {notification.level === "success"
              ? "✓"
              : notification.level === "warning"
                ? "!"
                : "i"}
          </span>
          <div>
            <strong>{notification.title}</strong>
            <p>{notification.message}</p>
          </div>
          <button
            onClick={() => dismiss(notification.id)}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
