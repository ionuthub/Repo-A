import { useMemo, useState } from "react";
import clsx from "clsx";
import { Link } from "react-router-dom";
import { useWarehouseStore } from "../store/useWarehouseStore";
import type { DispatchLogEntry } from "../types/domain";
import { compactDate } from "../utils/formatters";

export function DispatchLogPage() {
  const logs = useWarehouseStore((state) => state.logs);
  const [action, setAction] = useState<DispatchLogEntry["action"] | "all">(
    "all",
  );
  const visible = useMemo(
    () => logs.filter((entry) => action === "all" || entry.action === action),
    [logs, action],
  );
  const actions: Array<DispatchLogEntry["action"] | "all"> = [
    "all",
    "received",
    "allocated",
    "revalidated",
    "held",
    "released",
    "note",
  ];
  return (
    <div className="page log-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">Audit trail</span>
          <h1>Dispatch log</h1>
          <p>
            A chronological record of order movement and operator decisions.
          </p>
        </div>
        <div className="log-total">
          <strong>{logs.length}</strong>
          <span>events this shift</span>
        </div>
      </header>
      <section className="log-filter">
        <span>Show:</span>
        {actions.map((item) => (
          <button
            className={clsx(action === item && "active")}
            key={item}
            onClick={() => setAction(item)}
          >
            {item}
          </button>
        ))}
      </section>
      <section className="log-panel">
        <div className="log-head">
          <span>Time</span>
          <span>Event</span>
          <span>Order</span>
          <span>Details</span>
          <span>Actor</span>
        </div>
        {visible.map((entry) => (
          <div className="log-row" key={entry.id}>
            <time>{compactDate(entry.timestamp)}</time>
            <span>
              <i className={`event-dot event-${entry.action}`} />
              {entry.action}
            </span>
            <Link to={`/orders/${entry.orderId}`}>{entry.orderId}</Link>
            <p>{entry.detail}</p>
            <span>{entry.actor}</span>
          </div>
        ))}
        {!visible.length ? (
          <div className="empty-state">
            <h2>No events in this view</h2>
            <p>Select another event type.</p>
          </div>
        ) : null}
      </section>
      <footer className="log-footer">
        Entries are retained for 90 days. <button>Export current view</button>
      </footer>
    </div>
  );
}
