import {
  OrdersArraySchema,
  type OrdersArray,
} from "~/.server/material-stock/domain/order/order";
import type { ShopifyOrderRepository } from "~/.server/material-stock/domain/order/order-repository";
import shopify from "~/.server/shopify.config";
import type { Session } from "@shopify/shopify-api";

export class ShopifyOrderGraphRepository implements ShopifyOrderRepository {
  async getOrders(session: Session): Promise<OrdersArray> {
    const client = new shopify.clients.Graphql({ session });

    const query = `
      query {
        orders(first: 100) {
          edges {
            cursor
            node {
              id
              customer {
                id
                displayName
              }
              shippingAddress {
                id
                address1
                address2
                city
                country
                zip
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

    const orders = response.data.orders.edges.map((edge: any) => edge.node);
    if (!orders) {
      return [];
    }
    console.log("orders", orders);

    const variants = orders.flatMap((order: any) => ({
      id: order.id,
      customer: {
        id: order.customer.id,
        displayName: order.customer.displayName,
      },
      shippingAddress: {
        id: order.shippingAddress.id,
        address1: order.shippingAddress.address1,
        address2: order.shippingAddress.address2 || "",
        city: order.shippingAddress.city,
        country: order.shippingAddress.country,
        zip: order.shippingAddress.zip,
      },
      createdAt: order.createdAt,
    }));

    return OrdersArraySchema.parse(variants);
  }
}
