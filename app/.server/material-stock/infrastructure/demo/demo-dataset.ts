import type { Category } from "../../domain/category/category";
import { CategoryTag } from "../../domain/category/enum/category-tag";
import type { Order, OrderItem } from "../../domain/order/order";
import type { ProductMaterials } from "../../domain/product-materials/product-materials";
import type { ProductWithVariants } from "../../domain/product/product";
import type { RawMaterial } from "../../domain/raw-material/raw-material";
import type { SupplierOrder } from "../../domain/supplier-order/supplier-order";
import { roundMoney, sumMoney } from "../../domain/shared/money";

/**
 * Sample data for a fictional stationery studio. It feeds both the database
 * seed and the in-memory demo, and is deterministic: the same `now` always
 * gives the same data, so every server instance shows the same shop. Sales are
 * generated per calendar day, so past days stay as they were when time moves on.
 */
export interface DemoDataset {
  categories: Category[];
  rawMaterials: RawMaterial[];
  supplierOrders: SupplierOrder[];
  products: ProductWithVariants[];
  productMaterials: ProductMaterials[];
  orders: Order[];
}

const DAY_MS = 24 * 60 * 60 * 1000;
/** About 13 months, so a month can be compared with the same one last year. */
const HISTORY_DAYS = 400;
/** Order numbers count up from this day. */
const FIRST_SALE = Date.UTC(2025, 0, 1);

const CATEGORIES: [id: string, name: string, tag: CategoryTag][] = [
  ["cardboard", "Cardboard", CategoryTag.PACKAGING],
  ["boxes", "Boxes", CategoryTag.PACKAGING],
  ["ribbon", "Ribbon", CategoryTag.PACKAGING],
  ["paper", "Paper", CategoryTag.PRODUCT],
  ["ink", "Ink", CategoryTag.PRODUCT],
  ["binding", "Binding", CategoryTag.PRODUCT],
];

const MATERIALS: {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  reorderPoint: number;
  supplier: string;
  leadTimeDays: number;
}[] = [
  { id: "kraft-board", name: "Kraft board sheet", price: 0.45, category: "cardboard", stock: 140, reorderPoint: 60, supplier: "PaperWorks Ltd", leadTimeDays: 7 },
  { id: "recycled-filler", name: "Recycled filler", price: 0.1, category: "cardboard", stock: 48, reorderPoint: 60, supplier: "BoxCo", leadTimeDays: 10 },
  { id: "gift-box", name: "Rigid gift box", price: 1.2, category: "boxes", stock: 9, reorderPoint: 12, supplier: "BoxCo", leadTimeDays: 10 },
  { id: "mailer-box", name: "Mailer box, small", price: 0.85, category: "boxes", stock: 64, reorderPoint: 20, supplier: "BoxCo", leadTimeDays: 10 },
  { id: "satin-ribbon", name: "Satin ribbon (m)", price: 0.3, category: "ribbon", stock: 22, reorderPoint: 30, supplier: "Ribbon & Co", leadTimeDays: 5 },
  { id: "matte-paper", name: "Matte paper sheet", price: 0.04, category: "paper", stock: 2600, reorderPoint: 800, supplier: "PaperWorks Ltd", leadTimeDays: 7 },
  { id: "recycled-paper", name: "Recycled paper sheet", price: 0.03, category: "paper", stock: 900, reorderPoint: 1000, supplier: "PaperWorks Ltd", leadTimeDays: 7 },
  { id: "cotton-paper", name: "Cotton paper card", price: 0.22, category: "paper", stock: 180, reorderPoint: 60, supplier: "PaperWorks Ltd", leadTimeDays: 7 },
  { id: "black-ink", name: "Black pigment ink (ml)", price: 0.05, category: "ink", stock: 640, reorderPoint: 150, supplier: "InkStream", leadTimeDays: 4 },
  { id: "colour-ink", name: "Colour ink (ml)", price: 0.12, category: "ink", stock: 75, reorderPoint: 100, supplier: "InkStream", leadTimeDays: 4 },
  { id: "linen-thread", name: "Linen thread (m)", price: 0.06, category: "binding", stock: 95, reorderPoint: 40, supplier: "Ribbon & Co", leadTimeDays: 5 },
  { id: "linen-cover", name: "Linen cover cloth", price: 1.1, category: "binding", stock: 26, reorderPoint: 10, supplier: "Ribbon & Co", leadTimeDays: 5 },
  { id: "wax-seal", name: "Wax seal", price: 0.18, category: "binding", stock: 120, reorderPoint: 40, supplier: "Ribbon & Co", leadTimeDays: 5 },
];

/** Months, 0 to 11, in which something sells several times better. */
const CHRISTMAS = [10, 11];
const NEW_YEAR = [10, 11, 0];
const WEDDINGS = [2, 3, 4, 5];
const PEAK_FACTOR = 2.5;

interface Popularity {
  /** How often it is chosen, relative to the other variants. */
  weight: number;
  /** Most units of it in one order. */
  max: number;
  peak?: number[];
}

/** Average orders per day in each month: quiet summers, busy Christmas. */
const ORDERS_PER_DAY = [0.8, 1.1, 1.1, 1.2, 1.3, 1.1, 0.8, 0.7, 1.1, 1.3, 2, 2.6];

const CATALOGUE: {
  id: string;
  name: string;
  variants: {
    id: string;
    name: string;
    price: number;
    popularity: Popularity;
    bom: Record<string, number>;
  }[];
}[] = [
  {
    id: "notebook",
    name: "Personalised notebook",
    variants: [
      { id: "notebook-a5-lined", name: "A5 / Lined", price: 16, popularity: { weight: 20, max: 2 }, bom: { "matte-paper": 60, "kraft-board": 2, "black-ink": 4, "linen-thread": 1 } },
      { id: "notebook-a5-dotted", name: "A5 / Dotted", price: 16, popularity: { weight: 9, max: 2 }, bom: { "recycled-paper": 60, "kraft-board": 2, "black-ink": 5, "linen-thread": 1 } },
      { id: "notebook-a4-linen", name: "A4 / Linen cover", price: 28, popularity: { weight: 1.5, max: 1 }, bom: { "matte-paper": 90, "kraft-board": 4, "linen-cover": 1, "black-ink": 8, "linen-thread": 2 } },
    ],
  },
  {
    id: "greeting-card",
    name: "Greeting card",
    variants: [
      { id: "card-single", name: "Single", price: 4.5, popularity: { weight: 24, max: 5 }, bom: { "cotton-paper": 1, "colour-ink": 2 } },
      { id: "card-pack-5", name: "Pack of 5", price: 18, popularity: { weight: 11, max: 2, peak: CHRISTMAS }, bom: { "cotton-paper": 5, "colour-ink": 10, "mailer-box": 1, "satin-ribbon": 1 } },
    ],
  },
  {
    id: "gift-set",
    name: "Gift box set",
    variants: [
      { id: "gift-classic", name: "Classic", price: 24, popularity: { weight: 9, max: 2, peak: CHRISTMAS }, bom: { "gift-box": 1, "satin-ribbon": 2, "recycled-filler": 3 } },
      { id: "gift-deluxe", name: "Deluxe", price: 42, popularity: { weight: 4, max: 1, peak: CHRISTMAS }, bom: { "gift-box": 1, "satin-ribbon": 3, "recycled-filler": 4, "wax-seal": 1, "linen-cover": 1, "mailer-box": 1 } },
    ],
  },
  {
    id: "wedding",
    name: "Wedding stationery",
    variants: [
      { id: "wedding-invites", name: "Invitations, set of 25", price: 65, popularity: { weight: 2, max: 1, peak: WEDDINGS }, bom: { "cotton-paper": 25, "black-ink": 25, "wax-seal": 25 } },
      { id: "wedding-save-date", name: "Save the date, set of 25", price: 38, popularity: { weight: 1, max: 1, peak: WEDDINGS }, bom: { "cotton-paper": 13, "colour-ink": 25 } },
    ],
  },
  {
    id: "calendar",
    name: "Desk calendar",
    // Deliberately has no bill of materials, to show how unknown costs appear.
    variants: [{ id: "calendar-desk", name: "Standard", price: 19, popularity: { weight: 1.5, max: 1, peak: NEW_YEAR }, bom: {} }],
  },
];

const CUSTOMERS = [
  "Alba Ferrer", "Noah Lindqvist", "Marta Ruiz", "Elio Conti", "Ines Duarte",
  "Hugo Marchand", "Sofia Keller", "Leo Novak", "Clara Vidal", "Oscar Brandt",
  "Nora Jensen", "Pau Serra",
];

const ADDRESSES = [
  { address1: "Calle Ejemplo 12", city: "Madrid", province: "Madrid", country: "Spain", zip: "28004" },
  { address1: "Carrer de Mostra 8, 2n", city: "Barcelona", province: "Barcelona", country: "Spain", zip: "08012" },
  { address1: "Rua do Exemplo 45", city: "Porto", province: "Porto", country: "Portugal", zip: "4000-001" },
  { address1: "Via Esempio 3", city: "Bologna", province: "BO", country: "Italy", zip: "40121" },
  { address1: "Rue de l'Exemple 27", city: "Lyon", province: "Rhône", country: "France", zip: "69002" },
  { address1: "Musterstraße 19", city: "Berlin", province: "Berlin", country: "Germany", zip: "10115" },
];

const TAGS = [[], ["Gift"], [], ["Repeat"], ["Wholesale"], [], ["Gift", "Repeat"]];
const SHIPPING = [
  { type: "Standard", price: 3.5 },
  { type: "Express", price: 6.5 },
  { type: "Standard", price: 3.5 },
];

export function createDemoDataset(now: Date): DemoDataset {
  const daysAgo = (days: number) => new Date(now.getTime() - days * DAY_MS);
  const created = { createdAt: daysAgo(HISTORY_DAYS + 30), updatedAt: daysAgo(1) };

  return {
    categories: CATEGORIES.map(([id, name, tag]) => ({ id, name, tag, ...created })),
    rawMaterials: MATERIALS.map(({ category, supplier: _, ...material }) => ({
      ...material,
      categoryId: category,
      ...created,
    })),
    supplierOrders: createSupplierOrders(now),
    products: CATALOGUE.map((product) => ({
      id: product.id,
      name: product.name,
      ...created,
      variants: product.variants.map(({ id, name, price }) => ({
        id,
        name,
        price,
        productId: product.id,
        ...created,
      })),
    })),
    productMaterials: CATALOGUE.flatMap((product) =>
      product.variants.flatMap((variant) =>
        Object.entries(variant.bom).map(([rawMaterialId, quantity]) => ({
          id: `${variant.id}-${rawMaterialId}`,
          variantId: variant.id,
          rawMaterialId,
          quantity,
          ...created,
        }))
      )
    ),
    orders: createOrders(now),
  };
}

/** Every material is bought again every two to four months, at rising prices. */
function createSupplierOrders(now: Date): SupplierOrder[] {
  return MATERIALS.flatMap((material, index) => {
    const random = seededRandom(index + 1);
    const orders: SupplierOrder[] = [];
    let price = material.price;
    let daysAgo = 14 + index * 5;
    while (daysAgo < HISTORY_DAYS) {
      const date = new Date(now.getTime() - daysAgo * DAY_MS);
      orders.push({
        id: `supplier-order-${material.id}-${orders.length + 1}`,
        supplierName: material.supplier,
        rawMaterialId: material.id,
        quantity: material.reorderPoint * (2 + Math.floor(random() * 2)),
        price,
        createdAt: date,
        updatedAt: date,
      });
      price = roundMoney(price * (0.92 + random() * 0.08));
      daysAgo += 60 + Math.floor(random() * 60);
    }
    return orders;
  });
}

const VARIANTS = CATALOGUE.flatMap((product) =>
  product.variants.map((variant) => ({ ...variant, productName: product.name }))
);

function createOrders(now: Date): Order[] {
  const oldest = now.getTime() - HISTORY_DAYS * DAY_MS;
  const orders: Order[] = [];
  let number = 1000;

  for (let day = FIRST_SALE; day <= now.getTime(); day += DAY_MS) {
    for (const order of createOrdersOfDay(day)) {
      const time = order.createdAt.getTime();
      number++;
      if (time < oldest || time >= now.getTime()) continue;
      orders.push({ ...order, orderNumber: `#${number}` });
    }
  }
  return orders.reverse();
}

function createOrdersOfDay(day: number): Order[] {
  const random = seededRandom(day / DAY_MS);
  const pick = <T>(items: T[]): T => items[Math.floor(random() * items.length)];
  const month = new Date(day).getUTCMonth();
  const average = ORDERS_PER_DAY[month];
  // Between none and twice the average, without favouring any weekday.
  const count = Math.floor(random() * (2 * average + 1));

  const times = Array.from({ length: count }, () => 7 + random() * 15).sort(
    (a, b) => a - b
  );
  return times.map((hour, index) => {
    const id = `order-${new Date(day).toISOString().slice(0, 10)}-${index + 1}`;
    const shipping = pick(SHIPPING);
    const discount = random() < 0.08 ? 0.9 : 1;
    const chosen = new Set(
      Array.from({ length: 1 + Math.floor(random() * 2.4) }, () =>
        pickVariant(random, month)
      )
    );
    const items = [...chosen].map(
      (variant, line): OrderItem => ({
        id: `${id}-${line + 1}`,
        variantId: variant.id,
        productName: variant.productName,
        variantName: variant.name,
        quantity: 1 + Math.floor(random() * variant.popularity.max),
        unitPrice: roundMoney(variant.price * discount),
      })
    );
    const createdAt = new Date(day + Math.round(hour * 60) * 60_000);

    return {
      id,
      orderNumber: "",
      app: "Online Store",
      tags: pick(TAGS),
      customer: { id: `customer-${id}`, displayName: pick(CUSTOMERS) },
      shippingAddress: { ...pick(ADDRESSES), address2: null },
      shippingType: shipping.type,
      shippingPrice: shipping.price,
      totalPrice: sumMoney([
        ...items.map(({ quantity, unitPrice }) => quantity * unitPrice),
        shipping.price,
      ]),
      notes: null,
      items,
      cancelledAt: random() < 0.02 ? createdAt : null,
      createdAt,
    };
  });
}

function pickVariant(random: () => number, month: number) {
  const weights = VARIANTS.map(({ popularity: { weight, peak } }) =>
    peak?.includes(month) ? weight * PEAK_FACTOR : weight
  );
  let remaining = random() * weights.reduce((sum, weight) => sum + weight, 0);
  const index = weights.findIndex((weight) => (remaining -= weight) < 0);
  return VARIANTS[Math.max(0, index)];
}

/** Mulberry32: a small, well-distributed generator with a fixed seed. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
