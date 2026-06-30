import { PrismaClient } from "@prisma/client";
import { env } from "~/config";

async function fetchAll() {
  const prisma = new PrismaClient();
  const queryString = `{
        products(first: 100) {
            nodes {
                id
                title
                totalVariants
                createdAt
                updatedAt
                variants(first: 10) {
                    nodes {
                        id
                        displayName
                        price
                        createdAt
                        updatedAt
                    }
                }
            }
        }
    }`;

  // GRAPHQL API CALL
  const res = await fetch(env.SHOPIFY.API_URL!, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": env.SHOPIFY.ACCESS_TOKEN!,
    },
    body: JSON.stringify({
      query: queryString,
    }),
  });

  const { data } = await res.json();
  if (!res.ok) {
    throw new Error(data);
  }


  console.log(data)

  data.products.nodes.map(async (product: any) => {
    try {
      await prisma.product.create({
        data: {
          id: product.id,
          name: product.title,
          createdAt: new Date(product.createdAt),
          updatedAt: new Date(product.updatedAt),
        },
      });
    } catch (error) {
      console.error("Error parsing product data:", error);
      throw new Error("Failed to parse product data");
    }
    product.variants.nodes.map(async (variant: any) => {
      try {
        await prisma.variant.create({
          data: {
            id: variant.id,
            name:
              product.totalVariants === 1
                ? variant.displayName.split("-")[0]
                : variant.displayName.split("-")[1],
            price: parseFloat(variant.price),
            productId: product.id,
            createdAt: new Date(variant.createdAt),
            updatedAt: new Date(variant.updatedAt),
          },
        });
      } catch (error) {
        console.error("Error parsing variant data:", error);
        throw new Error("Failed to parse variant data");
      }
    });
  });
}

await fetchAll();
