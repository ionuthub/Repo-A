import clsx from "clsx";
import { format } from "date-fns";
import { NavLink, Outlet } from "react-router-dom";
import { useWarehouseStore } from "../store/useWarehouseStore";
import { Toasts } from "./Toasts";

const links = [
  { to: "/", label: "Orders", icon: "▤", end: true },
  { to: "/zones", label: "Zones", icon: "⬡", end: false },
  { to: "/log", label: "Dispatch log", icon: "↗", end: false },
];

export function Layout() {
  const orders = useWarehouseStore((state) => state.orders);
  const globalError = useWarehouseStore((state) => state.globalError);
  const clearError = useWarehouseStore((state) => state.clearError);
  const incoming = orders.filter((order) => order.status === "incoming").length;
  const ready = orders.filter((order) => order.status === "ready").length;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">W</span>
          <div>
            <strong>Waypoint</strong>
            <small>Dispatch OS</small>
          </div>
        </div>
        <nav aria-label="Main navigation">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                clsx("nav-link", isActive && "active")
              }
            >
              <span className="nav-icon">{link.icon}</span>
              {link.label}
              {link.to === "/" && incoming > 0 ? (
                <span className="nav-count">{incoming}</span>
              ) : null}
            </NavLink>
          ))}
        </nav>
        <div className="shift-card">
          <span className="eyebrow">Active shift</span>
          <strong>Morning · A</strong>
          <span>{format(new Date(), "EEE, MMM d")}</span>
          <div className="shift-stat">
            <span>Ready at dock</span>
            <b>{ready}</b>
          </div>
        </div>
        <div className="operator">
          <div className="avatar">JD</div>
          <div>
            <strong>Jordan Diaz</strong>
            <small>Dispatch operator</small>
          </div>
          <span className="online-dot" aria-label="Online" />
        </div>
      </aside>
      <main className="main-content">
        {globalError ? (
          <div className="error-banner" role="alert">
            <strong>Action failed</strong>
            <span>{globalError}</span>
            <button onClick={clearError}>Dismiss</button>
          </div>
        ) : null}
        <Outlet />
      </main>
      <Toasts />
    </div>
  );
}
