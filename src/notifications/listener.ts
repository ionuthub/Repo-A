import { eventBus } from "../events/bus";
import { publishNotification } from "./service";

let installed = false;

export function installNotificationListeners(): void {
  if (installed) return;
  installed = true;
  eventBus.on("shipment.released", ({ order, shipment }) => {
    publishNotification({
      level: "success",
      title: `Order ${order.id} released`,
      message: `${shipment.packageCount} package(s) are loading at dock ${shipment.dock}.`,
    });
  });
  eventBus.on("stock.low", ({ sku, zoneId, available }) => {
    publishNotification({
      level: "warning",
      title: `Low stock: ${sku}`,
      message: `${available} units remain available in ${zoneId}.`,
    });
  });
}
