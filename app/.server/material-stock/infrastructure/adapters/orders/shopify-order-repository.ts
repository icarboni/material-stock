import type { ShopifyOrderRepository } from "~/.server/material-stock/domain/order/order-repository";
import shopify from "~/.server/shopify.config";
import type { Session } from "@shopify/shopify-api";
import { PrismaClient } from "@prisma/client";
export class ShopifyOrderGraphRepository implements ShopifyOrderRepository {
  async fetchOrders(session: Session): Promise<void> {
    const client = new shopify.clients.Graphql({ session });
    const prisma = new PrismaClient();

    let hasNextPage
    let endCursor = null

    do {

      const query: string = `
      query {
        orders(first: 100, after: ${endCursor ? `"${endCursor}"` : null}) {
          edges {
            cursor
            node {
              id
              name
              tags
              note
              totalPrice
              app {
                name
              }
              customer {
                id
                displayName
              }
              shippingAddress {
                id
                address1
                address2
                city
                province
                country
                zip
              }
              currentShippingPriceSet {
                shopMoney {
                    amount
                }
              }
              shippingLine {
                title
              }
              createdAt
            }
          }
          pageInfo {
            hasNextPage
            hasPreviousPage
            startCursor
            endCursor
          }
        }
      }
    `;

      const response = await client.request(query);
      hasNextPage = response.data.orders.pageInfo.hasNextPage;
      endCursor = response.data.orders.pageInfo.endCursor;

      const orders = response.data.orders.edges.map((edge: any) => edge.node);
      if (!orders) {
        return;
      }

      orders.map(async (order: any) => {
        try {
          const existingOrder = await prisma.order.findUnique({
            where: { id: order.id },
          });
          if (existingOrder) {
            return;
          }

          await prisma.order.create({
            data: {
              id: order.id,
              orderNumber: order.name,
              app: order.app.name,
              tags: order.tags,
              customer: order.customer
                ? {
                    id: order.customer.id,
                    displayName: order.customer.displayName,
                  }
                : {},
              shippingAddress: order.shippingAddress
                ? {
                    id: order.shippingAddress.id,
                    address1: order.shippingAddress.address1,
                    address2: order.shippingAddress.address2 || "",
                    city: order.shippingAddress.city,
                    province: order.shippingAddress.province,
                    country: order.shippingAddress.country,
                    zip: order.shippingAddress.zip,
                  }
                : {},
              shippingType: order.shippingLine ? order.shippingLine.title : "",
              shippingPrice: order.currentShippingPriceSet
                ? parseFloat(order.currentShippingPriceSet.shopMoney.amount)
                : 0,
              totalPrice: parseFloat(order.totalPrice),
              notes: order.note,
              createdAt: new Date(order.createdAt),
            },
          });
        } catch (error) {
          console.error("Error parsing order data:", error);
          throw new Error("Failed to parse order data");
        }
      });
    } while (hasNextPage);
    
  }
}
