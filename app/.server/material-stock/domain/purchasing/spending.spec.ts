import { expect, it } from "vitest";
import { aSupplierOrder } from "../../testing/builders";
import { priceChange, priceHistory, spendByMonth, spendBySupplier } from "./spending";

const orders = [
  aSupplierOrder({ supplierName: "BoxCo", rawMaterialId: "box", quantity: 10, price: 1.2, createdAt: new Date("2026-03-05") }),
  aSupplierOrder({ supplierName: "BoxCo", rawMaterialId: "box", quantity: 10, price: 1, createdAt: new Date("2026-01-05") }),
  aSupplierOrder({ supplierName: "InkStream", rawMaterialId: "ink", quantity: 100, price: 0.25, createdAt: new Date("2026-03-20") }),
];

it("shows months without purchases as zero", () => {
  expect(spendByMonth(orders, new Date("2026-03-25"), 3)).toEqual([
    { month: "2026-01", total: 10 },
    { month: "2026-02", total: 0 },
    { month: "2026-03", total: 37 },
  ]);
});

it("ranks suppliers by spend", () => {
  expect(spendBySupplier(orders)).toEqual([
    { supplier: "InkStream", total: 25, orderCount: 1, lastOrderedAt: new Date("2026-03-20") },
    { supplier: "BoxCo", total: 22, orderCount: 2, lastOrderedAt: new Date("2026-03-05") },
  ]);
});

it("compares the latest price with the first", () => {
  const history = priceHistory(orders, "box");
  expect(history.map(({ price }) => price)).toEqual([1, 1.2]);
  expect(priceChange(history)).toBeCloseTo(0.2);
  expect(priceChange(priceHistory(orders, "ink"))).toBeNull();
});
