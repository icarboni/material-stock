import jsPDF from "jspdf";
import type { Order } from "~/.server/material-stock/domain/order/order";

// Label dimensions in mm (5cm x 3cm)
const LABEL_WIDTH = 50; // 5cm
const LABEL_HEIGHT = 30; // 3cm
const MARGIN = 2; // 2mm margin

// Helper function to calculate text width
function getTextWidth(doc: jsPDF, text: string, fontSize: number): number {
  doc.setFontSize(fontSize);
  return doc.getTextWidth(text);
}

// Helper function to wrap text to fit within max width
function wrapText(
  doc: jsPDF,
  text: string,
  maxWidth: number,
  fontSize: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const testWidth = getTextWidth(doc, testLine, fontSize);

    if (testWidth <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        // Single word is too long, truncate it
        const maxChars = Math.floor(
          (word.length * maxWidth) / getTextWidth(doc, word, fontSize)
        );
        lines.push(
          word.substring(0, maxChars) + (maxChars < word.length ? "..." : "")
        );
      }
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

// Helper function to find optimal font size and wrap text
function fitTextToWidth(
  doc: jsPDF,
  text: string,
  maxWidth: number,
  maxFontSize: number = 10,
  minFontSize: number = 6
): { lines: string[]; fontSize: number } {
  let fontSize = maxFontSize;
  let bestFit = { lines: [text], fontSize };

  // Try to fit the text with the maximum font size
  for (let testSize = maxFontSize; testSize >= minFontSize; testSize -= 0.5) {
    const wrappedLines = wrapText(doc, text, maxWidth, testSize);
    const maxLineWidth = Math.max(
      ...wrappedLines.map((line) => getTextWidth(doc, line, testSize))
    );

    if (maxLineWidth <= maxWidth) {
      bestFit = { lines: wrappedLines, fontSize: testSize };
      break;
    }
  }

  return bestFit;
}

export async function generateLabelsPDF(orders: Order[]) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: [LABEL_WIDTH, LABEL_HEIGHT], // Custom format: 5cm x 3cm
  });

  // Set font
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  orders.forEach((order, index) => {
    // Add new page for each order (except the first one)
    if (index > 0) {
      doc.addPage([LABEL_WIDTH, LABEL_HEIGHT], "landscape");
    }

    // Draw label border (optional, for visual reference)
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.1);
    doc.rect(0, 0, LABEL_WIDTH, LABEL_HEIGHT);

    // Prepare address data
    const customerName = order.customer.displayName;
    const address1 = order.shippingAddress.address1;
    const address2 = order.shippingAddress.address2 || "";
    const zip = order.shippingAddress.zip;
    const city = order.shippingAddress.city;
    const province = order.shippingAddress.province;
    const country =
      order.shippingAddress.country === "Spain"
        ? "España"
        : order.shippingAddress.country;

    // Calculate available width for text
    const availableWidth = LABEL_WIDTH - MARGIN * 2;
    let currentY = MARGIN + 4; // Start with margin + font height
    const lineHeight = 4; // Line spacing (reduced for smaller page)

    // Check if display name has 4 or more words
    const nameWords = customerName.split(" ").length;
    const useSmallFont = nameWords >= 4;
    const baseFontSize = useSmallFont ? 8 : 10;

    // Customer name
    doc.setFont("helvetica", "normal");
    const customerFit = fitTextToWidth(
      doc,
      customerName,
      availableWidth,
      baseFontSize,
      6
    );
    doc.setFontSize(customerFit.fontSize);
    customerFit.lines.forEach((line, index) => {
      doc.text(line, MARGIN, currentY);
      currentY += lineHeight;
    });

    // Address line 1 + address line 2
    doc.setFont("helvetica", "normal");
    const addressLine = address2 ? `${address1} ${address2}` : address1;
    const addressFit = fitTextToWidth(
      doc,
      addressLine,
      availableWidth,
      baseFontSize,
      6
    );
    doc.setFontSize(addressFit.fontSize);
    addressFit.lines.forEach((line, index) => {
      doc.text(line, MARGIN, currentY);
      currentY += lineHeight;
    });

    // ZIP and city
    const zipCity = `${zip} ${city}`;
    const zipCityFit = fitTextToWidth(
      doc,
      zipCity,
      availableWidth,
      baseFontSize,
      6
    );
    doc.setFontSize(zipCityFit.fontSize);
    zipCityFit.lines.forEach((line, index) => {
      doc.text(line, MARGIN, currentY);
      currentY += lineHeight;
    });

    // Province
    const provinceFit = fitTextToWidth(
      doc,
      province,
      availableWidth,
      baseFontSize,
      6
    );
    doc.setFontSize(provinceFit.fontSize);
    provinceFit.lines.forEach((line, index) => {
      doc.text(line, MARGIN, currentY);
      currentY += lineHeight;
    });

    // Country
    const countryFit = fitTextToWidth(
      doc,
      country,
      availableWidth,
      baseFontSize,
      6
    );
    doc.setFontSize(countryFit.fontSize);
    countryFit.lines.forEach((line, index) => {
      doc.text(line, MARGIN, currentY);
      currentY += lineHeight;
    });
  });

  // Add a small delay to show the loading spinner
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Save the PDF
  doc.save(`shipping-labels-${new Date().toISOString().split("T")[0]}.pdf`);
}
