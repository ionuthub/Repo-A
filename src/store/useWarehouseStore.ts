import { create } from "zustand";
import { allocateOrder } from "../dispatch/allocator";
import { releaseShipment } from "../dispatch/releaseService";
import { saveOrder } from "../dispatch/orderService";
import { seedLogs, seedOrders, seedZones } from "../data/seedData";
import { startRevalidationJob } from "../jobs/revalidation";
import { drainNotifications } from "../notifications/service";
import type {
  DispatchLogEntry,
  Notification,
  Order,
  OrderStatus,
  Zone,
} from "../types/domain";

interface Filters {
  search: string;
  status: OrderStatus | "all";
  type: Order["type"] | "all";
}

interface WarehouseState {
  orders: Order[];
  zones: Zone[];
  logs: DispatchLogEntry[];
  notifications: Notification[];
  filters: Filters;
  selectedOrderId?: string;
  loadingOrderIds: string[];
  globalError?: string;
  initialized: boolean;
  initialize: () => void;
  setSearch: (search: string) => void;
  setStatus: (status: Filters["status"]) => void;
  setType: (type: Filters["type"]) => void;
  selectOrder: (id?: string) => void;
  markReady: (id: string) => Promise<void>;
  allocate: (id: string) => Promise<void>;
  release: (id: string) => Promise<void>;
  addNote: (id: string, note: string) => Promise<void>;
  dismissNotification: (id: string) => void;
  clearError: () => void;
}

let stopJob: (() => void) | undefined;

function log(
  orderId: string,
  action: DispatchLogEntry["action"],
  actor: string,
  detail: string,
): DispatchLogEntry {
  return {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    orderId,
    action,
    actor,
    detail,
  };
}

function replaceOrder(orders: Order[], order: Order): Order[] {
  return orders.map((candidate) =>
    candidate.id === order.id ? order : candidate,
  );
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "An unexpected warehouse error occurred";
}

export const useWarehouseStore = create<WarehouseState>((set, get) => ({
  orders: structuredClone(seedOrders),
  zones: structuredClone(seedZones),
  logs: structuredClone(seedLogs),
  notifications: [],
  filters: {
    search: "",
    status: "all",
    type: "all",
  },
  loadingOrderIds: [],
  initialized: false,

  initialize() {
    if (get().initialized) return;
    set({ initialized: true });
    const pullNotifications = window.setInterval(() => {
      const additions = drainNotifications();
      if (additions.length) {
        set((state) => ({
          notifications: [...additions, ...state.notifications].slice(0, 8),
        }));
      }
    }, 300);
    stopJob = startRevalidationJob(
      () => ({ orders: get().orders, zones: get().zones }),
      (result) => {
        const entries = result.changedOrderIds.map((id) =>
          log(
            id,
            "revalidated",
            "Reservation job",
            "Allocation was held after stock revalidation",
          ),
        );
        set((state) => ({
          orders: result.orders,
          zones: result.zones,
          logs: [...entries, ...state.logs],
        }));
      },
    );
    window.addEventListener(
      "beforeunload",
      () => {
        window.clearInterval(pullNotifications);
        stopJob?.();
      },
      { once: true },
    );
  },

  setSearch(search) {
    set((state) => ({ filters: { ...state.filters, search } }));
  },

  setStatus(status) {
    set((state) => ({ filters: { ...state.filters, status } }));
  },

  setType(type) {
    set((state) => ({ filters: { ...state.filters, type } }));
  },

  selectOrder(selectedOrderId) {
    set({ selectedOrderId });
  },

  async allocate(id) {
    const order = get().orders.find((candidate) => candidate.id === id);
    if (!order) return;
    set((state) => ({
      loadingOrderIds: [...state.loadingOrderIds, id],
      globalError: undefined,
    }));
    try {
      const result = await allocateOrder(order, get().zones);
      const saved = await saveOrder(result.order);
      const detail = result.warnings.length
        ? `Allocation completed with ${result.warnings.length} warning(s)`
        : `${saved.allocations.length} stock allocation(s) reserved`;
      set((state) => ({
        orders: replaceOrder(state.orders, saved),
        zones: result.zones,
        logs: [
          log(
            id,
            saved.status === "held" ? "held" : "allocated",
            "Current operator",
            detail,
          ),
          ...state.logs,
        ],
      }));
    } catch (error) {
      set({ globalError: errorMessage(error) });
    } finally {
      set((state) => ({
        loadingOrderIds: state.loadingOrderIds.filter(
          (candidate) => candidate !== id,
        ),
      }));
    }
  },

  async markReady(id) {
    const order = get().orders.find((candidate) => candidate.id === id);
    if (!order || !["allocated", "picking"].includes(order.status)) return;
    set((state) => ({ loadingOrderIds: [...state.loadingOrderIds, id] }));
    try {
      const saved = await saveOrder({ ...order, status: "ready" });
      set((state) => ({
        orders: replaceOrder(state.orders, saved),
        logs: [
          log(
            id,
            "note",
            "Current operator",
            "Picking complete; shipment marked ready",
          ),
          ...state.logs,
        ],
      }));
    } catch (error) {
      set({ globalError: errorMessage(error) });
    } finally {
      set((state) => ({
        loadingOrderIds: state.loadingOrderIds.filter(
          (candidate) => candidate !== id,
        ),
      }));
    }
  },

  async release(id) {
    const order = get().orders.find((candidate) => candidate.id === id);
    if (!order) return;
    set((state) => ({
      loadingOrderIds: [...state.loadingOrderIds, id],
      globalError: undefined,
    }));
    try {
      const result = await releaseShipment(
        order,
        get().zones,
        "Current operator",
      );
      const saved = await saveOrder(result.order);
      set((state) => ({
        orders: replaceOrder(state.orders, saved),
        zones: result.zones,
        logs: [result.log, ...state.logs],
      }));
    } catch (error) {
      set({ globalError: errorMessage(error) });
    } finally {
      set((state) => ({
        loadingOrderIds: state.loadingOrderIds.filter(
          (candidate) => candidate !== id,
        ),
      }));
    }
  },

  async addNote(id, note) {
    const order = get().orders.find((candidate) => candidate.id === id);
    if (!order || !note.trim()) return;
    const saved = await saveOrder({
      ...order,
      notes: [...order.notes, note.trim()],
    });
    set((state) => ({
      orders: replaceOrder(state.orders, saved),
      logs: [log(id, "note", "Current operator", note.trim()), ...state.logs],
    }));
  },

  dismissNotification(id) {
    set((state) => ({
      notifications: state.notifications.filter(
        (notification) => notification.id !== id,
      ),
    }));
  },

  clearError() {
    set({ globalError: undefined });
  },
}));

export function filteredOrders(
  state: Pick<WarehouseState, "orders" | "filters">,
): Order[] {
  const query = state.filters.search.trim().toLowerCase();
  return state.orders.filter((order) => {
    const matchesText =
      !query ||
      [order.id, order.customerName, order.customerReference].some((value) =>
        value.toLowerCase().includes(query),
      );
    const matchesStatus =
      state.filters.status === "all" || order.status === state.filters.status;
    const matchesType =
      state.filters.type === "all" || order.type === state.filters.type;
    return matchesText && matchesStatus && matchesType;
  });
}
