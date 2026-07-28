import type {
  DispatchLogEntry,
  Order,
  OrderLine,
  OrderType,
  Priority,
  Zone,
} from "../types/domain";

const catalog = {
  "BX-100": {
    description: "Double-wall shipping carton",
    unitPrice: 2.45,
    weightKg: 0.35,
    temperature: "ambient" as const,
    hazardous: false,
  },
  "TP-220": {
    description: "Reinforced packing tape",
    unitPrice: 4.8,
    weightKg: 0.22,
    temperature: "ambient" as const,
    hazardous: false,
  },
  "GL-410": {
    description: "Nitrile handling gloves",
    unitPrice: 12.4,
    weightKg: 0.5,
    temperature: "ambient" as const,
    hazardous: false,
  },
  "SC-550": {
    description: "Barcode scanner cradle",
    unitPrice: 48.9,
    weightKg: 1.1,
    temperature: "ambient" as const,
    hazardous: false,
  },
  "LB-075": {
    description: "Thermal shipping labels",
    unitPrice: 18.75,
    weightKg: 0.7,
    temperature: "ambient" as const,
    hazardous: false,
  },
  "CL-900": {
    description: "Industrial solvent concentrate",
    unitPrice: 37.5,
    weightKg: 4.2,
    temperature: "ambient" as const,
    hazardous: true,
  },
  "BT-330": {
    description: "Lithium equipment battery",
    unitPrice: 82,
    weightKg: 2.8,
    temperature: "ambient" as const,
    hazardous: true,
  },
  "MD-120": {
    description: "Temperature-sensitive diagnostic kit",
    unitPrice: 145,
    weightKg: 0.8,
    temperature: "chilled" as const,
    hazardous: false,
  },
  "FR-210": {
    description: "Frozen calibration reference",
    unitPrice: 93,
    weightKg: 1.3,
    temperature: "frozen" as const,
    hazardous: false,
  },
  "PL-800": {
    description: "Reusable plastic pallet",
    unitPrice: 69,
    weightKg: 14,
    temperature: "ambient" as const,
    hazardous: false,
  },
};

type Sku = keyof typeof catalog;
const customers = [
  [
    "Harbor Retail Group",
    "Mia Chen",
    "55 Coastline Ave",
    "Portland",
    "ME",
    "04101",
  ],
  [
    "Evergreen Medical",
    "Noah Patel",
    "820 Clinic Way",
    "Boston",
    "MA",
    "02118",
  ],
  [
    "Summit Auto Parts",
    "Ava Williams",
    "1940 Industrial Rd",
    "Detroit",
    "MI",
    "48201",
  ],
  [
    "Northstar Foods",
    "Liam Garcia",
    "72 Market Street",
    "Chicago",
    "IL",
    "60607",
  ],
  [
    "Redwood Laboratory",
    "Emma Johnson",
    "9 Research Loop",
    "Sacramento",
    "CA",
    "95814",
  ],
  [
    "Bluebird Office Co",
    "Oliver Brown",
    "311 Commerce Blvd",
    "Austin",
    "TX",
    "78701",
  ],
  [
    "Keystone Hardware",
    "Sophia Davis",
    "680 Foundry Lane",
    "Pittsburgh",
    "PA",
    "15222",
  ],
  [
    "Metro Public Works",
    "Ethan Wilson",
    "100 Civic Plaza",
    "Denver",
    "CO",
    "80202",
  ],
  [
    "Orchard Hospitality",
    "Isabella Moore",
    "43 Guesthouse Dr",
    "Orlando",
    "FL",
    "32801",
  ],
  [
    "Cedar Supply Network",
    "Lucas Taylor",
    "128 Distribution Ct",
    "Seattle",
    "WA",
    "98101",
  ],
] as const;

const orderSpecs: Array<[OrderType, Priority, Array<[Sku, number]>, number]> = [
  [
    "express",
    "critical",
    [
      ["SC-550", 4],
      ["LB-075", 8],
    ],
    2,
  ],
  [
    "standard",
    "routine",
    [
      ["BX-100", 40],
      ["TP-220", 12],
    ],
    18,
  ],
  [
    "bulk",
    "routine",
    [
      ["PL-800", 55],
      ["BX-100", 180],
    ],
    30,
  ],
  [
    "hazardous",
    "urgent",
    [
      ["CL-900", 12],
      ["GL-410", 4],
    ],
    8,
  ],
  [
    "standard",
    "urgent",
    [
      ["GL-410", 20],
      ["LB-075", 10],
    ],
    12,
  ],
  ["express", "critical", [["MD-120", 6]], 3],
  [
    "standard",
    "routine",
    [
      ["TP-220", 25],
      ["BX-100", 50],
    ],
    26,
  ],
  [
    "bulk",
    "routine",
    [
      ["PL-800", 40],
      ["TP-220", 100],
    ],
    34,
  ],
  ["hazardous", "urgent", [["BT-330", 18]], 10],
  [
    "standard",
    "routine",
    [
      ["FR-210", 8],
      ["MD-120", 5],
    ],
    20,
  ],
  [
    "express",
    "critical",
    [
      ["GL-410", 10],
      ["SC-550", 2],
    ],
    4,
  ],
  [
    "standard",
    "routine",
    [
      ["LB-075", 32],
      ["TP-220", 15],
    ],
    22,
  ],
  [
    "bulk",
    "urgent",
    [
      ["BX-100", 240],
      ["PL-800", 25],
    ],
    28,
  ],
  [
    "hazardous",
    "urgent",
    [
      ["CL-900", 8],
      ["BT-330", 6],
    ],
    9,
  ],
  [
    "standard",
    "routine",
    [
      ["SC-550", 7],
      ["GL-410", 14],
    ],
    17,
  ],
  [
    "express",
    "critical",
    [
      ["MD-120", 4],
      ["LB-075", 3],
    ],
    5,
  ],
  ["standard", "urgent", [["FR-210", 12]], 14],
  [
    "bulk",
    "routine",
    [
      ["TP-220", 130],
      ["GL-410", 80],
    ],
    32,
  ],
  [
    "standard",
    "routine",
    [
      ["BX-100", 75],
      ["LB-075", 20],
    ],
    24,
  ],
  [
    "hazardous",
    "critical",
    [
      ["BT-330", 9],
      ["CL-900", 5],
    ],
    7,
  ],
];

function line(
  orderIndex: number,
  lineIndex: number,
  sku: Sku,
  quantity: number,
): OrderLine {
  return {
    id: `LINE-${orderIndex + 1}-${lineIndex + 1}`,
    sku,
    quantity,
    ...catalog[sku],
  };
}

export const seedOrders: Order[] = orderSpecs.map(
  ([type, priority, specs, dueHours], index) => {
    const customer = customers[index % customers.length];
    const createdAt = new Date(
      Date.now() - (index + 1) * 37 * 60_000,
    ).toISOString();
    const dueAt = new Date(Date.now() + dueHours * 60 * 60_000).toISOString();
    return {
      id: `ORD-${String(10481 + index).padStart(5, "0")}`,
      customerReference: `PO-${202600 + index * 13}`,
      customerName: customer[0],
      type,
      status: "incoming",
      priority,
      createdAt,
      dueAt,
      destination: {
        company: customer[0],
        contact: customer[1],
        line1: customer[2],
        city: customer[3],
        region: customer[4],
        postalCode: customer[5],
        country: "US",
      },
      lines: specs.map(([sku, quantity], lineIndex) =>
        line(index, lineIndex, sku, quantity),
      ),
      allocations: [],
      notes: index % 4 === 0 ? ["Customer requests dispatch confirmation"] : [],
    };
  },
);

function stock(sku: Sku, onHand: number, reserved: number, lot: string) {
  return {
    sku,
    description: catalog[sku].description,
    onHand,
    reserved,
    reorderPoint: Math.max(5, Math.floor(onHand * 0.15)),
    lotCode: lot,
  };
}

export const seedZones: Zone[] = [
  {
    id: "ZA-01",
    name: "General Storage A",
    kind: "general",
    capacity: 2200,
    active: true,
    temperature: "ambient",
    stock: [
      stock("BX-100", 800, 25, "BX2407A"),
      stock("TP-220", 340, 10, "TP2405D"),
      stock("GL-410", 190, 8, "GL2406B"),
      stock("LB-075", 230, 12, "LB2407C"),
    ],
  },
  {
    id: "ZB-02",
    name: "Fast Pick",
    kind: "fast-pick",
    capacity: 700,
    active: true,
    temperature: "ambient",
    stock: [
      stock("BX-100", 170, 18, "BX2407F"),
      stock("TP-220", 90, 5, "TP2406F"),
      stock("GL-410", 85, 4, "GL2407F"),
      stock("SC-550", 48, 2, "SC2404A"),
      stock("LB-075", 110, 6, "LB2407F"),
    ],
  },
  {
    id: "ZC-03",
    name: "Bulk Racking",
    kind: "bulk",
    capacity: 5200,
    active: true,
    temperature: "ambient",
    stock: [
      stock("BX-100", 1500, 0, "BX2406P"),
      stock("TP-220", 620, 0, "TP2405P"),
      stock("GL-410", 360, 0, "GL2404P"),
      stock("PL-800", 180, 6, "PL2403A"),
    ],
  },
  {
    id: "ZS-04",
    name: "Controlled Materials",
    kind: "secure",
    capacity: 500,
    active: true,
    temperature: "ambient",
    stock: [
      stock("CL-900", 95, 4, "CL2407H"),
      stock("BT-330", 72, 3, "BT2406H"),
      stock("GL-410", 50, 0, "GL2407S"),
    ],
  },
  {
    id: "ZC-05",
    name: "Cold Chain",
    kind: "cold",
    capacity: 420,
    active: true,
    temperature: "chilled",
    stock: [
      stock("MD-120", 85, 4, "MD2407C"),
      stock("FR-210", 12, 0, "FR2406X"),
    ],
  },
  {
    id: "ST-06",
    name: "Outbound Staging",
    kind: "staging",
    capacity: 300,
    active: true,
    temperature: "ambient",
    stock: [],
  },
];

export const seedLogs: DispatchLogEntry[] = seedOrders
  .slice(0, 8)
  .map((order, index) => ({
    id: `LOG-SEED-${index + 1}`,
    timestamp: order.createdAt,
    orderId: order.id,
    action: "received",
    actor: "EDI gateway",
    detail: `Order received from ${order.customerName} with ${order.lines.length} line(s)`,
  }));
