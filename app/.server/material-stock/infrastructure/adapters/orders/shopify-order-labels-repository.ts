import {
  OrdersArraySchema,
  type OrdersArray,
} from "~/.server/material-stock/domain/order/order";
import type { ShopifyOrderLabelsRepository } from "~/.server/material-stock/domain/order/order-repository";
import shopify from "~/.server/shopify.config";
import type { Session } from "@shopify/shopify-api";

export class ShopifyOrderLabelsGraphRepository implements ShopifyOrderLabelsRepository {
  async getOrdersForLabels(
    session: Session,
    month?: string
  ): Promise<OrdersArray> {
    const client = new shopify.clients.Graphql({ session });

    // Default to current month if no month specified
    const currentDate = new Date();
    const defaultMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`;
    const selectedMonth = month || defaultMonth;

    // Create date filter for the selected month (first day of the month)
    const monthDate = new Date(selectedMonth + "-01");
    const monthStart = monthDate.toISOString().split("T")[0];

    // Create end date filter (last day of the selected month)
    const monthEnd = new Date(
      monthDate.getFullYear(),
      monthDate.getMonth() + 1,
      0
    );
    const monthEndStr = monthEnd.toISOString().split("T")[0];

    const queryStringBookish = `tags:Joy subscription, created_at:>=${monthStart} AND created_at:<=${monthEndStr}`;
    const queryStringOrdinaryMail = `tags:Joy subscription, created_at:>=${monthStart} AND created_at:<=${monthEndStr}`;
    const query = `
      query {
        orders(first: 200, sortKey: CREATED_AT, query: "${queryStringBookish}") {
          edges {
            cursor
            node {
              id
              name
              tags
              totalPrice
              app {
                id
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

    const orders = response.data.orders.edges.map((edge: any) => edge.node);
    if (!orders) {
      return [];
    }

    const variants = orders.flatMap((order: any) => ({
      id: order.id,
      orderNumber: order.name,
      app: order.app.name,
      tags: order.tags,
      customer: {
        id: order.customer.id,
        displayName: order.customer.displayName,
      },
      shippingAddress: {
        id: order.shippingAddress.id,
        address1: order.shippingAddress.address1,
        address2: order.shippingAddress.address2 || "",
        city: order.shippingAddress.city,
        province: order.shippingAddress.province,
        country: order.shippingAddress.country,
        zip: order.shippingAddress.zip,
      },
      shippingType: order.shippingLine.title,
      shippingPrice: parseFloat(order.currentShippingPriceSet.shopMoney.amount),
      totalPrice: parseFloat(order.totalPrice),
      notes: order.notes,
      createdAt: order.createdAt,
    }));

    return OrdersArraySchema.parse(variants);
  }
}
