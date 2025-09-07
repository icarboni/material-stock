import jsPDF from "jspdf";
import type { Order } from "~/.server/material-stock/domain/order/order";

// Label dimensions in mm (5cm x 3cm)
const LABEL_WIDTH = 50; // 5cm
const LABEL_HEIGHT = 30; // 3cm
const MARGIN = 2; // 2mm margin

export async function generateLabelsPDF(orders: Order[]) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: [LABEL_WIDTH, LABEL_HEIGHT], // Custom format: 5cm x 3cm
  });

  // Set font
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);

  orders.forEach((order, index) => {
    // Add new page for each order (except the first one)
    if (index > 0) {
      doc.addPage([LABEL_WIDTH, LABEL_HEIGHT], "landscape");
    }

    // Position the label at the top-left corner since the page is exactly the label size
    const labelX = MARGIN;
    const labelY = MARGIN;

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
    const country = order.shippingAddress.country;

    // Calculate text positioning
    let currentY = MARGIN + 4; // Start with margin + font height
    const lineHeight = 3; // Line spacing (reduced for smaller page)

    // Customer name (larger font)
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text(customerName, MARGIN, currentY);
    currentY += lineHeight + 1;

    // Address line 1 + address line 2
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    const addressLine = address2 ? `${address1} ${address2}` : address1;
    doc.text(addressLine, MARGIN, currentY);
    currentY += lineHeight;

    // ZIP and city
    const zipCity = `${zip} ${city}`;
    doc.text(zipCity, MARGIN, currentY);
    currentY += lineHeight;

    // City again (as requested)
    doc.text(city, MARGIN, currentY);
    currentY += lineHeight;

    // Country
    doc.text(country, MARGIN, currentY);
  });

  // Add a small delay to show the loading spinner
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Save the PDF
  doc.save(`shipping-labels-${new Date().toISOString().split("T")[0]}.pdf`);
}
