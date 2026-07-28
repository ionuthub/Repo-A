import { useEffect } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Layout } from "./components/Layout";
import { installNotificationListeners } from "./notifications/listener";
import { DispatchLogPage } from "./pages/DispatchLogPage";
import { OrderDetailPage } from "./pages/OrderDetailPage";
import { OrderListPage } from "./pages/OrderListPage";
import { ZoneOverviewPage } from "./pages/ZoneOverviewPage";
import { useWarehouseStore } from "./store/useWarehouseStore";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <OrderListPage /> },
      { path: "orders/:orderId", element: <OrderDetailPage /> },
      { path: "zones", element: <ZoneOverviewPage /> },
      { path: "log", element: <DispatchLogPage /> },
    ],
  },
]);

export default function App() {
  const initialize = useWarehouseStore((state) => state.initialize);
  useEffect(() => {
    installNotificationListeners();
    initialize();
  }, [initialize]);
  return <RouterProvider router={router} />;
}
