import { describe, expect, it } from "vitest";
import { anOrder } from "~/.server/material-stock/testing/builders";
import { addressLines, LABEL, layoutLabel } from "./shipping-label";

// Every character is half as wide as the font is tall.
const measure = (text: string, fontSize: number) => text.length * fontSize * 0.3528 * 0.5;
const height = ({ lines, lineHeight }: ReturnType<typeof layoutLabel>) =>
  lines.length * lineHeight;
const maxHeight = LABEL.height - LABEL.margin * 2;
const maxWidth = LABEL.width - LABEL.margin * 2;

describe("addressLines", () => {
  it("formats an address and leaves out empty parts", () => {
    const order = anOrder({
      customer: { id: "1", displayName: "Alba Ferrer" },
      shippingAddress: {
        address1: "Calle 12",
        address2: null,
        city: "Madrid",
        province: "Madrid",
        country: "Spain",
        zip: "28004",
      },
    });
    expect(addressLines(order)).toEqual(["Alba Ferrer", "Calle 12", "28004 Madrid", "España"]);
  });

  it("works without a customer or an address", () => {
    expect(addressLines({ customer: null, shippingAddress: null })).toEqual([]);
  });
});

describe("layoutLabel", () => {
  it("uses the largest font for a short address", () => {
    expect(layoutLabel(["Alba", "Calle 12"], measure)).toMatchObject({
      fontSize: 10,
      lines: ["Alba", "Calle 12"],
    });
  });

  it("shrinks a long address until it fits", () => {
    const text = Array.from({ length: 5 }, () => "A fairly long line of address text here");
    const layout = layoutLabel(text, measure);

    expect(layout.fontSize).toBeLessThan(10);
    expect(height(layout)).toBeLessThanOrEqual(maxHeight);
    expect(layout.lines.join(" ")).toBe(text.join(" "));
  });

  it("breaks a word that is wider than the label", () => {
    const word = "x".repeat(80);
    const { lines, fontSize } = layoutLabel([word], measure);
    expect(lines.join("")).toBe(word);
    expect(lines.every((line) => measure(line, fontSize) <= maxWidth)).toBe(true);
  });

  it("never prints outside the label", () => {
    const layout = layoutLabel(Array(40).fill("Too many lines"), measure);
    expect(height(layout)).toBeLessThanOrEqual(maxHeight);
  });
});
