import { ZoneCard } from "../components/ZoneCard";
import { useWarehouseStore } from "../store/useWarehouseStore";
import { quantity } from "../utils/formatters";

export function ZoneOverviewPage() {
  const zones = useWarehouseStore((state) => state.zones);
  const total = zones.reduce(
    (sum, zone) =>
      sum + zone.stock.reduce((stock, item) => stock + item.onHand, 0),
    0,
  );
  const reserved = zones.reduce(
    (sum, zone) =>
      sum + zone.stock.reduce((stock, item) => stock + item.reserved, 0),
    0,
  );
  const alerts = zones.reduce(
    (sum, zone) =>
      sum +
      zone.stock.filter(
        (item) => item.onHand - item.reserved <= item.reorderPoint,
      ).length,
    0,
  );
  return (
    <div className="page zones-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">Inventory map</span>
          <h1>Warehouse zones</h1>
          <p>
            Live availability and reservation levels across all storage areas.
          </p>
        </div>
        <button className="button secondary" onClick={() => window.print()}>
          Print stock report
        </button>
      </header>
      <section className="summary-strip zone-summary">
        <div>
          <div>
            <strong>
              {zones.filter((zone) => zone.active).length}/{zones.length}
            </strong>
            <small>Zones operational</small>
          </div>
        </div>
        <div>
          <div>
            <strong>{quantity(total)}</strong>
            <small>Units on hand</small>
          </div>
        </div>
        <div>
          <div>
            <strong>{quantity(reserved)}</strong>
            <small>Units reserved</small>
          </div>
        </div>
        <div>
          <div>
            <strong>{alerts}</strong>
            <small>Reorder alerts</small>
          </div>
        </div>
      </section>
      <section className="zone-grid">
        {zones.map((zone) => (
          <ZoneCard zone={zone} key={zone.id} />
        ))}
      </section>
    </div>
  );
}
