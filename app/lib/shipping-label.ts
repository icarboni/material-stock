import type { Order } from "~/.server/material-stock/domain/order/order";

/** Label size and margin in millimetres. */
export const LABEL = { width: 50, height: 30, margin: 2 };

const FONT_SIZES = [10, 9, 8, 7, 6, 5];
const MM_PER_POINT = 0.3528;
const LINE_SPACING = 1.15;

/** Returns the width in millimetres of a text at a font size in points. */
export type MeasureText = (text: string, fontSize: number) => number;

export interface LabelLayout {
  fontSize: number;
  lineHeight: number;
  lines: string[];
}

/** The text of each label line, without empty ones. */
export function addressLines({
  customer,
  shippingAddress: address,
}: Pick<Order, "customer" | "shippingAddress">): string[] {
  return [
    customer?.displayName,
    joinPresent(address?.address1, address?.address2),
    joinPresent(address?.zip, address?.city),
    // Many cities share their province's name, so do not print it twice.
    address?.province === address?.city ? null : address?.province,
    address?.country === "Spain" ? "España" : address?.country,
  ].filter((line): line is string => Boolean(line));
}

function joinPresent(...parts: (string | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

/** Picks the largest font at which every line fits on the label. */
export function layoutLabel(text: string[], measure: MeasureText): LabelLayout {
  const maxWidth = LABEL.width - LABEL.margin * 2;
  const maxHeight = LABEL.height - LABEL.margin * 2;
  let layout: LabelLayout = { fontSize: 0, lineHeight: 0, lines: [] };

  for (const fontSize of FONT_SIZES) {
    const lineHeight = fontSize * MM_PER_POINT * LINE_SPACING;
    const lines = text.flatMap((line) =>
      wrap(line, maxWidth, (part) => measure(part, fontSize))
    );
    layout = { fontSize, lineHeight, lines };
    if (lines.length * lineHeight <= maxHeight) return layout;
  }

  // Longer than any real address: keep what fits rather than print outside.
  const capacity = Math.floor(maxHeight / layout.lineHeight);
  return { ...layout, lines: layout.lines.slice(0, capacity) };
}

function wrap(
  text: string,
  maxWidth: number,
  measure: (text: string) => number
): string[] {
  const lines: string[] = [];
  let current = "";

  for (const word of text.split(/\s+/)) {
    const candidate = current ? `${current} ${word}` : word;
    if (measure(candidate) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    current = "";
    // A single word can be wider than the label, so break it by character.
    for (const character of word) {
      if (current && measure(current + character) > maxWidth) {
        lines.push(current);
        current = "";
      }
      current += character;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/** Builds a PDF with one label per page and downloads it. */
export async function downloadLabels(orders: Order[]): Promise<void> {
  // Loaded on demand: the library is large and only this action needs it.
  const { jsPDF } = await import("jspdf");
  const size: [number, number] = [LABEL.width, LABEL.height];
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: size });
  pdf.setFont("helvetica", "normal");

  orders.forEach((order, index) => {
    if (index > 0) pdf.addPage(size, "landscape");
    const { fontSize, lineHeight, lines } = layoutLabel(
      addressLines(order),
      (text, points) => pdf.setFontSize(points).getTextWidth(text)
    );
    pdf.setFontSize(fontSize);
    lines.forEach((line, row) => {
      pdf.text(line, LABEL.margin, LABEL.margin + lineHeight * row, {
        baseline: "top",
      });
    });
  });

  pdf.save(`shipping-labels-${new Date().toISOString().slice(0, 10)}.pdf`);
}
