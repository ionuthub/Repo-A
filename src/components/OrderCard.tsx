import clsx from "clsx";
import { Link } from "react-router-dom";
import type { Order } from "../types/domain";
import {
  money,
  orderUnits,
  relativeDue,
  statusLabel,
} from "../utils/formatters";

interface OrderCardProps {
  order: Order;
  onAllocate: (id: string) => void;
  busy: boolean;
}

export function OrderCard({ order, onAllocate, busy }: OrderCardProps) {
  const allocated = order.allocations.reduce(
    (sum, allocation) => sum + allocation.quantity,
    0,
  );
  const units = orderUnits(order);
  const progress = units
    ? Math.min(100, Math.round((allocated / units) * 100))
    : 0;
  return (
    <article className={clsx("order-card", `priority-${order.priority}`)}>
      <div className="order-card-top">
        <div>
          <div className="order-id-row">
            <Link to={`/orders/${order.id}`} className="order-id">
              {order.id}
            </Link>
            <span className={clsx("status-pill", `status-${order.status}`)}>
              {statusLabel(order.status)}
            </span>
          </div>
          <strong className="customer-name">{order.customerName}</strong>
          <small>{order.customerReference}</small>
        </div>
        <div
          className={clsx(
            "due-box",
            order.priority === "critical" && "critical",
          )}
        >
          <span>{relativeDue(order.dueAt)}</span>
          <small>{order.priority} priority</small>
        </div>
      </div>
      <div className="order-metrics">
        <div>
          <span>Order type</span>
          <strong className="capitalize">{order.type}</strong>
        </div>
        <div>
          <span>Lines / units</span>
          <strong>
            {order.lines.length} / {units}
          </strong>
        </div>
        <div>
          <span>Order value</span>
          <strong>{order.total ? money(order.total) : "Pending"}</strong>
        </div>
        <div>
          <span>Ship to</span>
          <strong>
            {order.destination.city}, {order.destination.region}
          </strong>
        </div>
      </div>
      <div className="allocation-progress">
        <div>
          <span>Stock allocation</span>
          <b>
            {allocated} of {units} units
          </b>
        </div>
        <div className="progress-track">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="order-card-actions">
        <Link className="button secondary" to={`/orders/${order.id}`}>
          View details
        </Link>
        {order.status === "incoming" || order.status === "held" ? (
          <button
            className="button primary"
            onClick={() => onAllocate(order.id)}
            disabled={busy}
          >
            {busy ? "Allocating…" : "Allocate stock"}
          </button>
        ) : (
          <Link className="button primary" to={`/orders/${order.id}`}>
            {order.status === "ready"
              ? "Release shipment"
              : "Continue dispatch"}
          </Link>
        )}
      </div>
    </article>
  );
}
