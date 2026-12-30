import { describe, expect, it } from "vitest";
import { aMaterial, anItem } from "../../testing/builders";
import { byUrgency, dailyMaterialUse, forecastMaterial } from "./material-forecast";

const now = new Date("2026-03-15T12:00:00Z");
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000);
const material = aMaterial({ id: "ink", price: 0.5, stock: 100, reorderPoint: 10, leadTimeDays: 7 });
const bills = new Map([["card", [{ material, quantityPerUnit: 2 }]]]);
const sale = (quantity: number, soldAt: Date) => ({
  ...anItem({ variantId: "card", quantity }),
  soldAt,
});

describe("dailyMaterialUse", () => {
  it("averages the last 60 days", () => {
    const use = dailyMaterialUse(
      [sale(30, daysAgo(10)), sale(30, daysAgo(50)), sale(500, daysAgo(80))],
      bills,
      now
    );
    expect(use.get("ink")).toBe(2);
  });

  it("does not spread a young shop's sales over days before it opened", () => {
    expect(dailyMaterialUse([sale(20, daysAgo(19.5))], bills, now).get("ink")).toBe(2);
  });

  it("always counts the first sale", () => {
    expect(dailyMaterialUse([sale(21, daysAgo(20))], bills, now).get("ink")).toBe(2);
  });

  it("does not overreact to a first sale", () => {
    expect(dailyMaterialUse([sale(7, daysAgo(1))], bills, now).get("ink")).toBe(1);
  });

  it("ignores variants without a bill of materials, and no sales at all", () => {
    expect(dailyMaterialUse([{ ...anItem(), soldAt: now }], bills, now).size).toBe(0);
    expect(dailyMaterialUse([], bills, now).size).toBe(0);
  });
});

describe("forecastMaterial", () => {
  it("subtracts the delivery time from the day it runs out", () => {
    expect(forecastMaterial(material, 5, now)).toMatchObject({
      daysLeft: 20,
      runsOutOn: daysAgo(-20),
      reorderBy: daysAgo(-13),
      status: "ok",
      suggestedPurchase: 0,
    });
  });

  it.each([
    ["order-now", 14.3], // 7 days left, 7 to deliver
    ["order-soon", 8], // 12.5 days left
    ["ok", 7], // 14.3 days left
  ])("is %s at %d used per day", (status, dailyUse) => {
    expect(forecastMaterial(material, dailyUse, now).status).toBe(status);
  });

  it("buys enough for the delivery time and a month after it", () => {
    // 8 a day for 37 days, minus the 100 in stock.
    expect(forecastMaterial(material, 8, now)).toMatchObject({
      suggestedPurchase: 196,
      purchaseCost: 98,
    });
  });

  it("never says to order in the past", () => {
    expect(forecastMaterial(material, 50, now).reorderBy).toEqual(now);
  });

  it("knows no order date without a delivery time", () => {
    const forecast = forecastMaterial({ ...material, leadTimeDays: null }, 5, now);
    expect(forecast).toMatchObject({ daysLeft: 20, reorderBy: null, status: "ok" });
  });

  it("still uses the reorder point when nothing was sold", () => {
    expect(forecastMaterial({ ...material, stock: 10 }, 0, now)).toMatchObject({
      daysLeft: null,
      runsOutOn: null,
      status: "order-soon",
      suggestedPurchase: 10,
    });
  });

  it("is urgent when nothing is left", () => {
    expect(forecastMaterial({ ...material, stock: 0 }, 0, now).status).toBe("order-now");
  });
});

it("sorts the most urgent first, and unused materials last", () => {
  const names = [
    forecastMaterial({ ...material, name: "unused" }, 0, now),
    forecastMaterial({ ...material, name: "later" }, 2, now),
    forecastMaterial({ ...material, name: "now" }, 50, now),
    forecastMaterial({ ...material, name: "soon" }, 8, now),
  ]
    .sort(byUrgency)
    .map(({ name }) => name);
  expect(names).toEqual(["now", "soon", "later", "unused"]);
});
