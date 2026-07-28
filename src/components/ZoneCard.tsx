import clsx from "clsx";
import type { Zone } from "../types/domain";
import { quantity } from "../utils/formatters";

export function ZoneCard({ zone }: { zone: Zone }) {
  const onHand = zone.stock.reduce((sum, item) => sum + item.onHand, 0);
  const reserved = zone.stock.reduce((sum, item) => sum + item.reserved, 0);
  const utilization = Math.min(100, Math.round((onHand / zone.capacity) * 100));
  const low = zone.stock.filter(
    (item) => item.onHand - item.reserved <= item.reorderPoint,
  );
  return (
    <article className="zone-card">
      <header>
        <div className={clsx("zone-symbol", `zone-${zone.kind}`)}>⬡</div>
        <div>
          <span className="eyebrow">{zone.id}</span>
          <h2>{zone.name}</h2>
        </div>
        <span className={clsx("availability", zone.active ? "open" : "closed")}>
          {zone.active ? "Operational" : "Offline"}
        </span>
      </header>
      <div className="zone-capacity">
        <div>
          <span>Capacity used</span>
          <strong>{utilization}%</strong>
        </div>
        <div className="progress-track">
          <span style={{ width: `${utilization}%` }} />
        </div>
        <small>
          {quantity(onHand)} of {quantity(zone.capacity)} unit positions
        </small>
      </div>
      <div className="zone-stats">
        <div>
          <span>Available</span>
          <strong>{quantity(onHand - reserved)}</strong>
        </div>
        <div>
          <span>Reserved</span>
          <strong>{quantity(reserved)}</strong>
        </div>
        <div>
          <span>SKUs</span>
          <strong>{zone.stock.length}</strong>
        </div>
      </div>
      <div className="stock-list">
        <div className="stock-heading">
          <span>Stock item</span>
          <span>Available</span>
        </div>
        {zone.stock.length ? (
          zone.stock.map((item) => (
            <div className="stock-row" key={`${zone.id}-${item.sku}`}>
              <div>
                <strong>{item.sku}</strong>
                <small>{item.description}</small>
              </div>
              <span
                className={clsx(
                  item.onHand - item.reserved <= item.reorderPoint &&
                    "stock-low",
                )}
              >
                {quantity(item.onHand - item.reserved)}
              </span>
            </div>
          ))
        ) : (
          <p className="empty-inline">No inventory stored in this zone.</p>
        )}
      </div>
      {low.length ? (
        <div className="low-warning">
          △ {low.length} item{low.length > 1 ? "s" : ""} at or below reorder
          point
        </div>
      ) : null}
    </article>
  );
}
