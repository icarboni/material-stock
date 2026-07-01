import { PrismaClient, CategoryTag } from "@prisma/client";
import { faker } from "@faker-js/faker";

const db = new PrismaClient();

/**
 * Seeds a coherent demo dataset for the inventory / bill-of-materials domain:
 * categories -> raw materials -> supplier orders, and products -> variants ->
 * product materials (the BOM), plus a batch of customer orders.
 *
 * Safe to run repeatedly: it wipes the relevant tables first.
 */
async function main() {
  console.log("🌱  Seeding database...");

  // Clear existing data (respecting FK order).
  await db.productMaterials.deleteMany();
  await db.supplierOrder.deleteMany();
  await db.variant.deleteMany();
  await db.product.deleteMany();
  await db.rawMaterial.deleteMany();
  await db.category.deleteMany();
  await db.order.deleteMany();

  // --- Categories -----------------------------------------------------------
  const categoryData: { name: string; tag: CategoryTag }[] = [
    { name: "Cardboard", tag: CategoryTag.PACKAGING },
    { name: "Boxes", tag: CategoryTag.PACKAGING },
    { name: "Ribbon", tag: CategoryTag.PACKAGING },
    { name: "Paper", tag: CategoryTag.PRODUCT },
    { name: "Ink", tag: CategoryTag.PRODUCT },
    { name: "Adhesive", tag: CategoryTag.PRODUCT },
  ];
  const categories = await Promise.all(
    categoryData.map((data) => db.category.create({ data }))
  );
  const byCategory = (name: string) =>
    categories.find((c) => c.name === name)!.id;
  console.log(`  • ${categories.length} categories`);

  // --- Raw materials --------------------------------------------------------
  // stock/reorderPoint are set deliberately: some materials sit below their
  // reorder point so the dashboard's reorder panel has something to show.
  const rawMaterialData = [
    { name: "Kraft Cardboard Sheet", price: 0.45, category: "Cardboard", stock: 40, reorderPoint: 25 },
    { name: "Recycled Filler", price: 0.1, category: "Cardboard", stock: 8, reorderPoint: 15 },
    { name: "Rigid Gift Box", price: 1.2, category: "Boxes", stock: 5, reorderPoint: 10 },
    { name: "Mailer Box (small)", price: 0.85, category: "Boxes", stock: 60, reorderPoint: 20 },
    { name: "Satin Ribbon (1m)", price: 0.3, category: "Ribbon", stock: 12, reorderPoint: 15 },
    { name: "Premium Matte Paper", price: 0.15, category: "Paper", stock: 200, reorderPoint: 50 },
    { name: "Recycled Paper A5", price: 0.08, category: "Paper", stock: 15, reorderPoint: 20 },
    { name: "Black Pigment Ink", price: 0.05, category: "Ink", stock: 90, reorderPoint: 20 },
    { name: "Colour Ink Set", price: 0.12, category: "Ink", stock: 4, reorderPoint: 10 },
    { name: "Double-sided Tape", price: 0.08, category: "Adhesive", stock: 55, reorderPoint: 15 },
  ];
  const rawMaterials = await Promise.all(
    rawMaterialData.map((m) =>
      db.rawMaterial.create({
        data: {
          name: m.name,
          price: m.price,
          categoryId: byCategory(m.category),
          stock: m.stock,
          reorderPoint: m.reorderPoint,
        },
      })
    )
  );
  const byMaterial = (name: string) =>
    rawMaterials.find((m) => m.name === name)!.id;
  console.log(`  • ${rawMaterials.length} raw materials`);

  // --- Supplier orders ------------------------------------------------------
  const suppliers = ["PaperWorks Ltd", "BoxCo", "InkStream", "Ribbon & Co"];
  const supplierOrders = await Promise.all(
    rawMaterials.flatMap((m) =>
      Array.from({ length: faker.number.int({ min: 1, max: 2 }) }, () =>
        db.supplierOrder.create({
          data: {
            supplierName: faker.helpers.arrayElement(suppliers),
            rawMaterialId: m.id,
            quantity: faker.number.int({ min: 50, max: 500 }),
            price: m.price,
            createdAt: faker.date.recent({ days: 90 }),
          },
        })
      )
    )
  );
  console.log(`  • ${supplierOrders.length} supplier orders`);

  // --- Products, variants & bill of materials -------------------------------
  const catalogue: {
    name: string;
    variants: { name: string; price: number; materials: [string, number][] }[];
  }[] = [
    {
      name: "Personalized Notebook",
      variants: [
        {
          name: "A5 / Lined",
          price: 14.0,
          materials: [
            ["Premium Matte Paper", 60],
            ["Kraft Cardboard Sheet", 2],
            ["Black Pigment Ink", 4],
            ["Double-sided Tape", 1],
          ],
        },
        {
          name: "A5 / Dotted",
          price: 14.0,
          materials: [
            ["Recycled Paper A5", 60],
            ["Kraft Cardboard Sheet", 2],
            ["Black Pigment Ink", 4],
          ],
        },
      ],
    },
    {
      name: "Custom Greeting Card",
      variants: [
        {
          name: "Single",
          price: 4.5,
          materials: [
            ["Premium Matte Paper", 1],
            ["Colour Ink Set", 1],
          ],
        },
        {
          name: "Pack of 5",
          price: 18.0,
          materials: [
            ["Premium Matte Paper", 5],
            ["Colour Ink Set", 5],
            ["Mailer Box (small)", 1],
            ["Satin Ribbon (1m)", 1],
          ],
        },
      ],
    },
    {
      name: "Gift Box Set",
      variants: [
        {
          name: "Classic",
          price: 24.0,
          materials: [
            ["Rigid Gift Box", 1],
            ["Satin Ribbon (1m)", 2],
            ["Recycled Filler", 3],
          ],
        },
      ],
    },
  ];

  let variantCount = 0;
  let bomCount = 0;
  for (const product of catalogue) {
    const createdProduct = await db.product.create({
      data: { id: faker.string.uuid(), name: product.name },
    });
    for (const variant of product.variants) {
      const createdVariant = await db.variant.create({
        data: {
          id: faker.string.uuid(),
          name: `${product.name} - ${variant.name}`,
          price: variant.price,
          productId: createdProduct.id,
        },
      });
      variantCount++;
      for (const [materialName, quantity] of variant.materials) {
        await db.productMaterials.create({
          data: {
            variantId: createdVariant.id,
            rawMaterialId: byMaterial(materialName),
            quantity,
          },
        });
        bomCount++;
      }
    }
  }
  console.log(
    `  • ${catalogue.length} products, ${variantCount} variants, ${bomCount} BOM lines`
  );

  // --- Customer orders ------------------------------------------------------
  const orderCount = 24;
  await Promise.all(
    Array.from({ length: orderCount }, (_, i) => {
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      const shippingPrice = faker.helpers.arrayElement([0, 3.5, 4.95, 6.5]);
      const subtotal = faker.number.float({ min: 12, max: 120, fractionDigits: 2 });
      return db.order.create({
        data: {
          orderNumber: `#${1000 + i}`,
          app: faker.helpers.arrayElement(["online_store", "pos", "draft_orders"]),
          customer: {
            id: faker.string.uuid(),
            displayName: `${firstName} ${lastName}`,
          },
          tags: faker.helpers.arrayElements(
            ["VIP", "Gift", "Wholesale", "Repeat"],
            faker.number.int({ min: 0, max: 2 })
          ),
          shippingAddress: {
            id: faker.string.uuid(),
            address1: faker.location.streetAddress(),
            city: faker.location.city(),
            province: faker.location.state(),
            country: faker.location.country(),
            zip: faker.location.zipCode(),
          },
          shippingType: faker.helpers.arrayElement(["Standard", "Express", "Pickup"]),
          shippingPrice,
          totalPrice: Number((subtotal + shippingPrice).toFixed(2)),
          notes: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.3 }) ?? null,
          createdAt: faker.date.recent({ days: 30 }),
        },
      });
    })
  );
  console.log(`  • ${orderCount} customer orders`);

  console.log("✅  Seeding complete.");
}

main()
  .catch((error) => {
    console.error("❌  Seeding failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
