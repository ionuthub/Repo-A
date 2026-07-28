import { useMemo } from "react";
import { OrderCard } from "../components/OrderCard";
import { filteredOrders, useWarehouseStore } from "../store/useWarehouseStore";
import type { Order, OrderStatus } from "../types/domain";

const statuses: Array<OrderStatus | "all"> = [
  "all",
  "incoming",
  "allocated",
  "picking",
  "ready",
  "held",
  "released",
];
const types: Array<Order["type"] | "all"> = [
  "all",
  "standard",
  "express",
  "bulk",
  "hazardous",
];

export function OrderListPage() {
  const orders = useWarehouseStore((state) => state.orders);
  const filters = useWarehouseStore((state) => state.filters);
  const loading = useWarehouseStore((state) => state.loadingOrderIds);
  const allocate = useWarehouseStore((state) => state.allocate);
  const setSearch = useWarehouseStore((state) => state.setSearch);
  const setStatus = useWarehouseStore((state) => state.setStatus);
  const setType = useWarehouseStore((state) => state.setType);
  const visible = useMemo(
    () => filteredOrders({ orders, filters }),
    [orders, filters],
  );
  const urgent = orders.filter(
    (order) => order.priority !== "routine" && order.status !== "released",
  ).length;
  const ready = orders.filter((order) => order.status === "ready").length;
  const held = orders.filter((order) => order.status === "held").length;

  return (
    <div className="page orders-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">Live operations</span>
          <h1>Incoming orders</h1>
          <p>
            Allocate stock, monitor pick progress, and release outbound
            shipments.
          </p>
        </div>
        <div className="header-clock">
          <span>Wave cutoff</span>
          <strong>14:30</strong>
          <small>Local warehouse time</small>
        </div>
      </header>
      <section className="summary-strip" aria-label="Order summary">
        <div>
          <span className="summary-icon orange">↗</span>
          <div>
            <strong>
              {orders.filter((order) => order.status === "incoming").length}
            </strong>
            <small>Awaiting allocation</small>
          </div>
        </div>
        <div>
          <span className="summary-icon red">!</span>
          <div>
            <strong>{urgent}</strong>
            <small>Urgent or critical</small>
          </div>
        </div>
        <div>
          <span className="summary-icon green">✓</span>
          <div>
            <strong>{ready}</strong>
            <small>Ready to release</small>
          </div>
        </div>
        <div>
          <span className="summary-icon gray">Ⅱ</span>
          <div>
            <strong>{held}</strong>
            <small>Orders on hold</small>
          </div>
        </div>
      </section>
      <section className="toolbar">
        <label className="search-box">
          <span>⌕</span>
          <input
            value={filters.search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search order, PO, or customer"
          />
        </label>
        <label>
          <span>Status</span>
          <select
            value={filters.status}
            onChange={(event) =>
              setStatus(event.target.value as OrderStatus | "all")
            }
          >
            {statuses.map((status) => (
              <option value={status} key={status}>
                {status === "all" ? "All statuses" : status}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Order type</span>
          <select
            value={filters.type}
            onChange={(event) =>
              setType(event.target.value as Order["type"] | "all")
            }
          >
            {types.map((type) => (
              <option value={type} key={type}>
                {type === "all" ? "All types" : type}
              </option>
            ))}
          </select>
        </label>
        <span className="result-count">
          {visible.length} order{visible.length === 1 ? "" : "s"}
        </span>
      </section>
      <section className="order-grid">
        {visible.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            onAllocate={(id) => void allocate(id)}
            busy={loading.includes(order.id)}
          />
        ))}
        {!visible.length ? (
          <div className="empty-state">
            <span>⌕</span>
            <h2>No matching orders</h2>
            <p>Try removing a filter or searching with another reference.</p>
          </div>
        ) : null}
      </section>
    </div>
  );
}
