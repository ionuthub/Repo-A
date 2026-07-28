import type { Order, OrderLine, OrderType, Zone } from "../types/domain";

export type PricingStrategy = "current" | "legacy";

export interface ZoneRule {
  id: string;
  score: number;
  zoneKinds: Zone["kind"][];
  pricing: PricingStrategy;
  applies: (order: Order, line: OrderLine) => boolean;
  prefer: (zone: Zone, order: Order, line: OrderLine) => number;
}

const typeKinds: Record<OrderType, Zone["kind"][]> = {
  standard: ["general", "fast-pick"],
  express: ["fast-pick", "general"],
  bulk: ["bulk", "general"],
  hazardous: ["secure"],
};

const pricingByType: Record<OrderType, PricingStrategy> = {
  standard: "current",
  express: "current",
  bulk: "legacy",
  hazardous: "current",
};

export const zoneRules: ZoneRule[] = [
  {
    id: "hazard-isolation",
    score: 100,
    zoneKinds: ["secure"],
    pricing: "current",
    applies: (order, line) => order.type === "hazardous" || line.hazardous,
    prefer: (zone) => (zone.kind === "secure" ? 80 : -100),
  },
  {
    id: "cold-chain",
    score: 90,
    zoneKinds: ["cold"],
    pricing: "current",
    applies: (_order, line) => line.temperature !== "ambient",
    prefer: (zone, _order, line) =>
      zone.temperature === line.temperature ? 70 : -100,
  },
  {
    id: "type-routing",
    score: 50,
    zoneKinds: ["general", "fast-pick", "bulk", "secure"],
    pricing: "current",
    applies: () => true,
    prefer: (zone, order) => {
      const position = typeKinds[order.type].indexOf(zone.kind);
      return position < 0 ? -50 : 40 - position * 10;
    },
  },
  {
    id: "capacity-balance",
    score: 10,
    zoneKinds: ["general", "fast-pick", "bulk", "secure", "cold"],
    pricing: "current",
    applies: () => true,
    prefer: (zone) => {
      const used = zone.stock.reduce((sum, item) => sum + item.onHand, 0);
      return Math.round((1 - used / zone.capacity) * 20);
    },
  },
];

export function rulesFor(order: Order, line: OrderLine): ZoneRule[] {
  return zoneRules
    .filter((rule) => rule.applies(order, line))
    .sort((left, right) => right.score - left.score);
}

export function pricingStrategyFor(order: Order): PricingStrategy {
  return pricingByType[order.type];
}

export function scoreZone(zone: Zone, order: Order, line: OrderLine): number {
  return rulesFor(order, line).reduce((score, rule) => {
    if (!rule.zoneKinds.includes(zone.kind)) return score - 25;
    return score + rule.prefer(zone, order, line);
  }, 0);
}
