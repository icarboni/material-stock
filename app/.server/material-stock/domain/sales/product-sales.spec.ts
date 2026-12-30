import { describe, expect, it } from "vitest";
import { aMaterial, anItem, anOrder, aProduct, aVariant } from "../../testing/builders";
import {
  changeBetween,
  itemsSold,
  salesByProduct,
  salesByVariant,
  shareOfSales,
  slowMovers,
} from "./product-sales";

const soldAt = new Date("2026-03-10T12:00:00Z");
const longAgo = new Date("2025-01-01T00:00:00Z");
const range = { start: new Date("2026-03-01"), end: new Date("2026-03-31") };

const card = aVariant({ id: "card", name: "Single", price: 5, createdAt: longAgo });
const pack = aVariant({ id: "pack", name: "Pack", price: 18, createdAt: longAgo });
const calendar = aVariant({ id: "calendar", price: 19, createdAt: longAgo });
const products = [
  aProduct({ id: "cards", name: "Cards", variants: [card, pack] }),
  aProduct({ id: "calendars", name: "Calendars", variants: [calendar] }),
];
const paper = aMaterial({ price: 0.5 });
const bills = new Map([
  ["card", [{ material: paper, quantityPerUnit: 1 }]],
  ["pack", [{ material: paper, quantityPerUnit: 5 }]],
]);

const sold = (...items: Parameters<typeof anItem>[0][]) =>
  items.map((item) => ({ ...anItem(item), soldAt }));

describe("itemsSold", () => {
  it("leaves out cancelled orders, refunded units and other periods", () => {
    const kept = anItem({ quantity: 2 });
    const items = itemsSold(
      [
        anOrder({ createdAt: soldAt, items: [kept, anItem({ quantity: 0 })] }),
        anOrder({ createdAt: soldAt, items: [anItem()], cancelledAt: soldAt }),
        anOrder({ createdAt: longAgo, items: [anItem()] }),
      ],
      range
    );
    expect(items).toEqual([{ ...kept, soldAt }]);
  });
});

describe("salesByVariant", () => {
  it("uses the price paid, not today's price, and today's material cost", () => {
    const [cards] = salesByVariant(
      sold(
        { variantId: "card", quantity: 3, unitPrice: 5 },
        { variantId: "card", quantity: 1, unitPrice: 4.5 }
      ),
      products,
      bills
    );
    expect(cards).toMatchObject({ units: 4, revenue: 19.5, profit: 17.5 });
  });

  it("lists variants without sales, and has no profit without a cost", () => {
    const sales = salesByVariant(
      sold({ variantId: "calendar", unitPrice: 19 }),
      products,
      bills
    );
    expect(sales.map(({ id, units, profit }) => [id, units, profit])).toEqual([
      ["card", 0, 0],
      ["pack", 0, 0],
      ["calendar", 1, null],
    ]);
  });

  it("keeps sales of variants that were removed from the shop", () => {
    const sales = salesByVariant(
      sold(
        { variantId: null, productName: "Poster", variantName: "A3", unitPrice: 12 },
        { variantId: "deleted", productName: "Poster", variantName: "A3", unitPrice: 12 }
      ),
      products,
      bills
    );
    expect(sales.at(-1)).toMatchObject({
      productId: null,
      productName: "Poster",
      units: 2,
      revenue: 24,
      profit: null,
    });
  });
});

describe("salesByProduct", () => {
  it("adds up variants", () => {
    const [cards] = salesByProduct(
      salesByVariant(
        sold(
          { variantId: "card", quantity: 2, unitPrice: 5 },
          { variantId: "pack", quantity: 1, unitPrice: 18 }
        ),
        products,
        bills
      )
    );
    expect(cards).toMatchObject({ name: "Cards", units: 3, revenue: 28, profit: 24.5 });
  });

  it("does not guess a profit when part of what sold has no cost", () => {
    const [cards] = salesByProduct(
      salesByVariant(
        sold({ variantId: "card" }, { variantId: "pack" }),
        products,
        new Map([["card", bills.get("card") ?? []]])
      )
    );
    expect(cards.profit).toBeNull();
  });
});

describe("shareOfSales", () => {
  const product = (name: string, revenue: number) => ({
    id: name,
    productId: name,
    name,
    units: 1,
    revenue,
    profit: null,
  });

  it("groups the smallest products and still adds up to everything", () => {
    const shares = shareOfSales(
      [product("a", 50), product("b", 5), product("c", 30), product("d", 15)],
      2
    );
    expect(shares.map(({ name, share }) => [name, share])).toEqual([
      ["a", 0.5],
      ["c", 0.3],
      ["Other", 0.2],
    ]);
  });

  it("does not hide a single product behind Other", () => {
    const shares = shareOfSales([product("a", 2), product("b", 1), product("c", 1)], 2);
    expect(shares.map(({ name }) => name)).toEqual(["a", "b", "c"]);
  });

  it("is empty when nothing sold", () => {
    expect(shareOfSales([product("a", 0)], 5)).toEqual([]);
  });
});

describe("slowMovers", () => {
  it("finds what sold under half the average, with its last sale", () => {
    const items = sold({ variantId: "card", quantity: 9 }, { variantId: "pack", quantity: 1 });
    const slow = slowMovers(
      salesByVariant(items, products, bills),
      products,
      [...items, { ...anItem({ variantId: "calendar" }), soldAt: longAgo }],
      range
    );
    expect(slow.map(({ id, lastSoldAt }) => [id, lastSoldAt])).toEqual([
      ["calendar", longAgo],
      ["pack", soldAt],
    ]);
  });

  it("gives a variant added during the period time to sell", () => {
    const recent = [aProduct({ variants: [aVariant({ createdAt: soldAt })] })];
    expect(slowMovers(salesByVariant([], recent, bills), recent, [], range)).toEqual([]);
  });
});

it("reports no change when there is nothing to compare with", () => {
  expect(changeBetween(12, 10)).toBeCloseTo(0.2);
  expect(changeBetween(0, 10)).toBe(-1);
  expect(changeBetween(12, 0)).toBeNull();
});
