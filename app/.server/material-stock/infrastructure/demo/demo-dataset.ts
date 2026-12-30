import type { Category } from "../../domain/category/category";
import { CategoryTag } from "../../domain/category/enum/category-tag";
import type { Order } from "../../domain/order/order";
import type { ProductMaterials } from "../../domain/product-materials/product-materials";
import type { ProductWithVariants } from "../../domain/product/product";
import type { RawMaterial } from "../../domain/raw-material/raw-material";
import type { SupplierOrder } from "../../domain/supplier-order/supplier-order";
import { roundMoney } from "../../domain/shared/money";

/**
 * Sample data for a fictional stationery studio. It feeds both the database
 * seed and the in-memory demo, and is deterministic: the same `now` always
 * gives the same data, so every server instance shows the same shop.
 */
export interface DemoDataset {
  categories: Category[];
  rawMaterials: RawMaterial[];
  supplierOrders: SupplierOrder[];
  products: ProductWithVariants[];
  productMaterials: ProductMaterials[];
  orders: Order[];
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const ORDER_COUNT = 96;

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
}[] = [
  { id: "kraft-board", name: "Kraft board sheet", price: 0.45, category: "cardboard", stock: 140, reorderPoint: 60, supplier: "PaperWorks Ltd" },
  { id: "recycled-filler", name: "Recycled filler", price: 0.1, category: "cardboard", stock: 48, reorderPoint: 60, supplier: "BoxCo" },
  { id: "gift-box", name: "Rigid gift box", price: 1.2, category: "boxes", stock: 9, reorderPoint: 12, supplier: "BoxCo" },
  { id: "mailer-box", name: "Mailer box, small", price: 0.85, category: "boxes", stock: 64, reorderPoint: 20, supplier: "BoxCo" },
  { id: "satin-ribbon", name: "Satin ribbon (m)", price: 0.3, category: "ribbon", stock: 22, reorderPoint: 30, supplier: "Ribbon & Co" },
  { id: "matte-paper", name: "Matte paper sheet", price: 0.04, category: "paper", stock: 2600, reorderPoint: 800, supplier: "PaperWorks Ltd" },
  { id: "recycled-paper", name: "Recycled paper sheet", price: 0.03, category: "paper", stock: 900, reorderPoint: 1000, supplier: "PaperWorks Ltd" },
  { id: "cotton-paper", name: "Cotton paper card", price: 0.22, category: "paper", stock: 180, reorderPoint: 60, supplier: "PaperWorks Ltd" },
  { id: "black-ink", name: "Black pigment ink (ml)", price: 0.05, category: "ink", stock: 640, reorderPoint: 150, supplier: "InkStream" },
  { id: "colour-ink", name: "Colour ink (ml)", price: 0.12, category: "ink", stock: 75, reorderPoint: 100, supplier: "InkStream" },
  { id: "linen-thread", name: "Linen thread (m)", price: 0.06, category: "binding", stock: 95, reorderPoint: 40, supplier: "Ribbon & Co" },
  { id: "linen-cover", name: "Linen cover cloth", price: 1.1, category: "binding", stock: 26, reorderPoint: 10, supplier: "Ribbon & Co" },
  { id: "wax-seal", name: "Wax seal", price: 0.18, category: "binding", stock: 120, reorderPoint: 40, supplier: "Ribbon & Co" },
];

const CATALOGUE: {
  id: string;
  name: string;
  variants: {
    id: string;
    name: string;
    price: number;
    bom: Record<string, number>;
  }[];
}[] = [
  {
    id: "notebook",
    name: "Personalised notebook",
    variants: [
      { id: "notebook-a5-lined", name: "A5 / Lined", price: 16, bom: { "matte-paper": 60, "kraft-board": 2, "black-ink": 4, "linen-thread": 1 } },
      { id: "notebook-a5-dotted", name: "A5 / Dotted", price: 16, bom: { "recycled-paper": 60, "kraft-board": 2, "black-ink": 5, "linen-thread": 1 } },
      { id: "notebook-a4-linen", name: "A4 / Linen cover", price: 28, bom: { "matte-paper": 90, "kraft-board": 4, "linen-cover": 1, "black-ink": 8, "linen-thread": 2 } },
    ],
  },
  {
    id: "greeting-card",
    name: "Greeting card",
    variants: [
      { id: "card-single", name: "Single", price: 4.5, bom: { "cotton-paper": 1, "colour-ink": 2 } },
      { id: "card-pack-5", name: "Pack of 5", price: 18, bom: { "cotton-paper": 5, "colour-ink": 10, "mailer-box": 1, "satin-ribbon": 1 } },
    ],
  },
  {
    id: "gift-set",
    name: "Gift box set",
    variants: [
      { id: "gift-classic", name: "Classic", price: 24, bom: { "gift-box": 1, "satin-ribbon": 2, "recycled-filler": 3 } },
      { id: "gift-deluxe", name: "Deluxe", price: 42, bom: { "gift-box": 1, "satin-ribbon": 3, "recycled-filler": 4, "wax-seal": 1, "linen-cover": 1, "mailer-box": 1 } },
    ],
  },
  {
    id: "wedding",
    name: "Wedding stationery",
    variants: [
      { id: "wedding-invites", name: "Invitations, set of 25", price: 65, bom: { "cotton-paper": 25, "black-ink": 25, "wax-seal": 25 } },
      { id: "wedding-save-date", name: "Save the date, set of 25", price: 38, bom: { "cotton-paper": 13, "colour-ink": 25 } },
    ],
  },
  {
    id: "calendar",
    name: "Desk calendar",
    // Deliberately has no bill of materials, to show how unknown costs appear.
    variants: [{ id: "calendar-desk", name: "Standard", price: 19, bom: {} }],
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
  const created = { createdAt: daysAgo(180), updatedAt: daysAgo(1) };

  return {
    categories: CATEGORIES.map(([id, name, tag]) => ({ id, name, tag, ...created })),
    rawMaterials: MATERIALS.map(({ category, supplier: _, ...material }) => ({
      ...material,
      categoryId: category,
      ...created,
    })),
    supplierOrders: MATERIALS.map((material, index) => ({
      id: `supplier-order-${material.id}`,
      supplierName: material.supplier,
      rawMaterialId: material.id,
      quantity: material.reorderPoint * 2,
      price: material.price,
      createdAt: daysAgo(20 + index * 3),
      updatedAt: daysAgo(20 + index * 3),
    })),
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

function createOrders(now: Date): Order[] {
  const random = seededRandom(20260701);
  const pick = <T>(items: T[]): T => items[Math.floor(random() * items.length)];
  const variants = CATALOGUE.flatMap((product) => product.variants);

  // Newest first, about 21 hours apart, so 12 weeks of history are covered.
  return Array.from({ length: ORDER_COUNT }, (_, index) => {
    const shipping = pick(SHIPPING);
    const items = 1 + Math.floor(random() * 3);
    let subtotal = 0;
    for (let item = 0; item < items; item++) subtotal += pick(variants).price;
    const hoursAgo = index * 21 + 1 + random() * 18;

    return {
      id: `order-${ORDER_COUNT - index}`,
      orderNumber: `#${1000 + ORDER_COUNT - index}`,
      app: "Online Store",
      tags: pick(TAGS),
      customer: { id: `customer-${index}`, displayName: pick(CUSTOMERS) },
      shippingAddress: { ...pick(ADDRESSES), address2: null },
      shippingType: shipping.type,
      shippingPrice: shipping.price,
      totalPrice: roundMoney(subtotal + shipping.price),
      notes: null,
      createdAt: new Date(now.getTime() - hoursAgo * HOUR_MS),
    };
  }).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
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
