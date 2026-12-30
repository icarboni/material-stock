import { PrismaClient } from "@prisma/client";
import { createDemoDataset } from "../../demo/demo-dataset";
import { toItemRows, toRow } from "../repositories/prisma-order-repository";

/**
 * Replaces everything in the database with sample data. Because it deletes
 * first, it only runs when DEMO_MODE is "true".
 */
async function main() {
  if (process.env.DEMO_MODE !== "true") {
    throw new Error(
      "Seeding deletes all existing data, so it only runs with DEMO_MODE=\"true\"."
    );
  }

  const db = new PrismaClient();
  const data = createDemoDataset(new Date());
  const variants = data.products.flatMap((product) => product.variants);
  const products = data.products.map(({ variants: _, ...product }) => product);

  try {
    // One transaction: a failure leaves the previous data in place.
    await db.$transaction([
      db.productMaterials.deleteMany(),
      db.supplierOrder.deleteMany(),
      db.variant.deleteMany(),
      db.product.deleteMany(),
      db.rawMaterial.deleteMany(),
      db.category.deleteMany(),
      db.orderItem.deleteMany(),
      db.order.deleteMany(),
      db.category.createMany({ data: data.categories }),
      db.rawMaterial.createMany({ data: data.rawMaterials }),
      db.supplierOrder.createMany({ data: data.supplierOrders }),
      db.product.createMany({ data: products }),
      db.variant.createMany({ data: variants }),
      db.productMaterials.createMany({ data: data.productMaterials }),
      db.order.createMany({ data: data.orders.map(toRow) }),
      db.orderItem.createMany({ data: data.orders.flatMap(toItemRows) }),
    ]);
    console.log(
      `Seeded ${products.length} products, ${variants.length} variants, ` +
        `${data.rawMaterials.length} materials and ${data.orders.length} orders.`
    );
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
