import shopify from "~/.server/shopify.config";
import type { Session } from "@shopify/shopify-api";
import { Device, PrismaClient } from "@prisma/client";
import type { ShopifyCalendarRepository } from "~/.server/material-stock/domain/calendar/calendar-repository";
import { DeviceDbSchema, LockTypeDbSchema, ProductCountDbSchema } from "~/.server/material-stock/domain/calendar/calendar";

export class ShopifyCalendarGraphRepository implements ShopifyCalendarRepository {
  async fetchCalendars(session: Session): Promise<void> {
    const client = new shopify.clients.Graphql({ session });
    const prisma = new PrismaClient();

    let hasNextPage;
    let endCursor = null;

    do {
      const query: string = `
      query {
        orders(first: 100, after: ${endCursor ? `"${endCursor}"` : null}, query: "tag:'Advent Calendar'") {
          edges {
            cursor
            node {
                name
                lineItems(first: 10) {
                    edges {
                        node {
                            name
                            variant {
                                title
                            }
                            customAttributes {
                                value
                            }
                        }
                    }
                }
            }
        }
        pageInfo {
            hasNextPage
            hasPreviousPage
            startCursor
            endCursor
        }
      }
    }`;

      const response = await client.request(query);
      hasNextPage = response.data.orders.pageInfo.hasNextPage;
      endCursor = response.data.orders.pageInfo.endCursor;

      const orders = response.data.orders.edges.map((edge: any) => edge.node);
      if (!orders) {
        return;
      }

      orders.map(async (order: any) => {
        try {
          const orderId = order.name;
            order.lineItems.edges.forEach(async (itemEdge: any) => {
              const item = itemEdge.node;
              if (
                !item.name.includes("Calendario de adviento")
              )
                return;
              const variantTitle = (item.variant?.title).split("/");
              const productCount = variantTitle[0].trim() === "24 días" ? "TWENTY_FOUR" : "TWELVE";
              const calendarName = item.customAttributes[0]?.value
              const device = this.getDeviceType(variantTitle[1].trim());
              const lockType = variantTitle[2].trim() === "Lazo" ? "Ribbon" : "Button";


              await prisma.calendar.create({
                data: {
                  orderId: orderId,
                  productCount: productCount as keyof typeof ProductCountDbSchema.enum,
                  calendarName: calendarName,
                  device: device,
                  lockType: lockType as keyof typeof LockTypeDbSchema.enum,
                },
              });
            });
        } catch (error) {
          console.error("Error parsing calendar data:", error);
          throw new Error("Failed to parse calendar data");
        }
      });
    } while (hasNextPage);
  }

  getDeviceType(variantTitle: any): Device {
    switch (variantTitle) {
      case "Libro (22x30)":
        return DeviceDbSchema.enum.Book as Device;
      case "Kindle normal (13x17)":
        return DeviceDbSchema.enum.Normal as Device;
      case "Kindle Paperwhite (14x19)":
        return DeviceDbSchema.enum.Paperwhite as Device;
      case "Otro":
        return DeviceDbSchema.enum.Otro as Device;
    default:
        return DeviceDbSchema.enum.Otro as Device;
    }  
}
}
