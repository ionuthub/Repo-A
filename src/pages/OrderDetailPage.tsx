import { useState } from "react";
import clsx from "clsx";
import { Link, useParams } from "react-router-dom";
import { useWarehouseStore } from "../store/useWarehouseStore";
import {
  compactDate,
  money,
  orderUnits,
  orderWeight,
  relativeDue,
  statusLabel,
} from "../utils/formatters";

export function OrderDetailPage() {
  const { orderId = "" } = useParams();
  const order = useWarehouseStore((state) =>
    state.orders.find((candidate) => candidate.id === orderId),
  );
  const zones = useWarehouseStore((state) => state.zones);
  const busy = useWarehouseStore((state) =>
    state.loadingOrderIds.includes(orderId),
  );
  const allocate = useWarehouseStore((state) => state.allocate);
  const markReady = useWarehouseStore((state) => state.markReady);
  const release = useWarehouseStore((state) => state.release);
  const addNote = useWarehouseStore((state) => state.addNote);
  const [note, setNote] = useState("");
  if (!order)
    return (
      <div className="page">
        <div className="empty-state">
          <h1>Order not found</h1>
          <Link to="/">Return to orders</Link>
        </div>
      </div>
    );
  const canAllocate = ["incoming", "held"].includes(order.status);
  const canReady = ["allocated", "picking"].includes(order.status);
  const canRelease = order.status === "ready";

  function submitNote(event: React.FormEvent) {
    event.preventDefault();
    if (!note.trim()) return;
    void addNote(orderId, note);
    setNote("");
  }

  return (
    <div className="page detail-page">
      <div className="breadcrumb">
        <Link to="/">Orders</Link>
        <span>/</span>
        <strong>{order.id}</strong>
      </div>
      <header className="detail-header">
        <div>
          <div className="order-title">
            <h1>{order.id}</h1>
            <span className={clsx("status-pill", `status-${order.status}`)}>
              {statusLabel(order.status)}
            </span>
            <span className={clsx("priority-tag", order.priority)}>
              {order.priority}
            </span>
          </div>
          <p>
            {order.customerName} · {order.customerReference}
          </p>
        </div>
        <div className="detail-actions">
          {canAllocate ? (
            <button
              className="button primary"
              disabled={busy}
              onClick={() => void allocate(order.id)}
            >
              {busy ? "Allocating…" : "Allocate stock"}
            </button>
          ) : null}
          {canReady ? (
            <button
              className="button primary"
              disabled={busy}
              onClick={() => void markReady(order.id)}
            >
              {busy ? "Saving…" : "Mark ready"}
            </button>
          ) : null}
          {canRelease ? (
            <button
              className="button release"
              disabled={busy}
              onClick={() => void release(order.id)}
            >
              {busy ? "Releasing…" : "Release shipment"}
            </button>
          ) : null}
          {order.status === "released" ? (
            <span className="released-label">
              ✓ Released from {order.assignedDock}
            </span>
          ) : null}
        </div>
      </header>
      <section className="detail-summary">
        <div>
          <span>Due</span>
          <strong>{relativeDue(order.dueAt)}</strong>
          <small>{compactDate(order.dueAt)}</small>
        </div>
        <div>
          <span>Order</span>
          <strong>
            {order.lines.length} lines · {orderUnits(order)} units
          </strong>
          <small>{orderWeight(order).toFixed(1)} kg total</small>
        </div>
        <div>
          <span>Value</span>
          <strong>
            {order.total ? money(order.total) : "Calculated on allocation"}
          </strong>
          <small className="capitalize">{order.type} handling</small>
        </div>
        <div>
          <span>Destination</span>
          <strong>
            {order.destination.city}, {order.destination.region}
          </strong>
          <small>{order.destination.country}</small>
        </div>
      </section>
      <div className="detail-columns">
        <div className="detail-main">
          <section className="panel">
            <header className="panel-header">
              <div>
                <span className="eyebrow">Fulfilment</span>
                <h2>Order lines</h2>
              </div>
              <span>{order.allocations.length} allocations</span>
            </header>
            <div className="line-table table-scroll">
              <div className="table-head">
                <span>SKU / item</span>
                <span>Qty</span>
                <span>Weight</span>
                <span>Unit price</span>
                <span>Allocation</span>
              </div>
              {order.lines.map((line) => {
                const allocations = order.allocations.filter(
                  (allocation) => allocation.lineId === line.id,
                );
                const allocated = allocations.reduce(
                  (sum, allocation) => sum + allocation.quantity,
                  0,
                );
                return (
                  <div className="table-row" key={line.id}>
                    <span>
                      <strong>{line.sku}</strong>
                      <small>{line.description}</small>
                      {line.hazardous ? <em>Controlled</em> : null}
                    </span>
                    <span>{line.quantity}</span>
                    <span>{(line.quantity * line.weightKg).toFixed(1)} kg</span>
                    <span>{money(line.unitPrice)}</span>
                    <span>
                      {allocations.length ? (
                        allocations.map((allocation) => (
                          <b
                            className="allocation-chip"
                            key={`${allocation.zoneId}-${allocation.lotCode}`}
                          >
                            {allocation.zoneId} · {allocation.quantity}
                          </b>
                        ))
                      ) : (
                        <small>Not allocated</small>
                      )}
                      <i>
                        {allocated}/{line.quantity}
                      </i>
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
          <section className="panel">
            <header className="panel-header">
              <div>
                <span className="eyebrow">Timeline</span>
                <h2>Operator notes</h2>
              </div>
            </header>
            <form className="note-form" onSubmit={submitNote}>
              <input
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Add a handoff note…"
              />
              <button className="button secondary">Add note</button>
            </form>
            <div className="notes-list">
              {order.notes.length ? (
                order.notes.map((item, index) => (
                  <div key={`${item}-${index}`}>
                    <span>•</span>
                    <p>
                      {item}
                      <small>Warehouse operations</small>
                    </p>
                  </div>
                ))
              ) : (
                <p className="empty-inline">
                  No notes recorded for this order.
                </p>
              )}
            </div>
          </section>
        </div>
        <aside className="detail-aside">
          <section className="panel">
            <span className="eyebrow">Ship to</span>
            <h2>{order.destination.company}</h2>
            <address>
              {order.destination.contact}
              <br />
              {order.destination.line1}
              <br />
              {order.destination.city}, {order.destination.region}{" "}
              {order.destination.postalCode}
              <br />
              {order.destination.country}
            </address>
          </section>
          <section className="panel">
            <span className="eyebrow">Dispatch</span>
            <dl>
              <div>
                <dt>Carrier</dt>
                <dd>{order.carrier ?? "Assigned at release"}</dd>
              </div>
              <div>
                <dt>Dock</dt>
                <dd>{order.assignedDock ?? "Pending validation"}</dd>
              </div>
              <div>
                <dt>Tracking</dt>
                <dd>{order.trackingNumber ?? "Not available"}</dd>
              </div>
            </dl>
          </section>
          <section className="panel">
            <span className="eyebrow">Zone availability</span>
            <div className="mini-zones">
              {zones
                .filter((zone) => zone.kind !== "staging")
                .map((zone) => (
                  <div key={zone.id}>
                    <span>{zone.id}</span>
                    <strong>
                      {zone.stock.reduce(
                        (sum, item) => sum + item.onHand - item.reserved,
                        0,
                      )}
                    </strong>
                    <small>available</small>
                  </div>
                ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
