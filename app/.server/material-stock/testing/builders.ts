import { faker } from "@faker-js/faker";
import type { Order, OrderItem } from "../domain/order/order";
import type { ProductMaterials } from "../domain/product-materials/product-materials";
import type { ProductWithVariants } from "../domain/product/product";
import type { RawMaterial } from "../domain/raw-material/raw-material";
import type { SupplierOrder } from "../domain/supplier-order/supplier-order";
import type { Variant } from "../domain/variant/variant";

// Builders fill in irrelevant fields at random, so each test states only the
// values that matter to it.

const dates = () => ({
  createdAt: faker.date.past(),
  updatedAt: faker.date.recent(),
});

export function aMaterial(values: Partial<RawMaterial> = {}): RawMaterial {
  return {
    id: faker.string.uuid(),
    name: faker.commerce.productMaterial(),
    price: 1,
    categoryId: faker.string.uuid(),
    stock: 100,
    reorderPoint: 10,
    leadTimeDays: null,
    ...dates(),
    ...values,
  };
}

export function aVariant(values: Partial<Variant> = {}): Variant {
  return {
    id: faker.string.uuid(),
    name: faker.commerce.productName(),
    price: 10,
    productId: faker.string.uuid(),
    ...dates(),
    ...values,
  };
}

export function aProduct(
  values: Partial<ProductWithVariants> = {}
): ProductWithVariants {
  return {
    id: faker.string.uuid(),
    name: faker.commerce.productName(),
    variants: [],
    ...dates(),
    ...values,
  };
}

export function aBomEntry(
  variantId: string,
  rawMaterialId: string,
  quantity: number
): ProductMaterials {
  return { id: faker.string.uuid(), variantId, rawMaterialId, quantity, ...dates() };
}

export function aSupplierOrder(
  values: Partial<SupplierOrder> = {}
): SupplierOrder {
  return {
    id: faker.string.uuid(),
    supplierName: faker.company.name(),
    rawMaterialId: faker.string.uuid(),
    quantity: 10,
    price: 1,
    ...dates(),
    ...values,
  };
}

export function anItem(values: Partial<OrderItem> = {}): OrderItem {
  return {
    id: faker.string.uuid(),
    variantId: faker.string.uuid(),
    productName: faker.commerce.productName(),
    variantName: "Standard",
    quantity: 1,
    unitPrice: 10,
    ...values,
  };
}

export function anOrder(values: Partial<Order> = {}): Order {
  return {
    id: faker.string.uuid(),
    orderNumber: `#${faker.number.int({ min: 1000, max: 9999 })}`,
    app: "Online Store",
    tags: [],
    customer: { id: faker.string.uuid(), displayName: faker.person.fullName() },
    shippingAddress: {
      address1: faker.location.streetAddress(),
      address2: null,
      city: faker.location.city(),
      province: faker.location.state(),
      country: "Spain",
      zip: faker.location.zipCode(),
    },
    shippingType: "Standard",
    shippingPrice: 3.5,
    totalPrice: 20,
    notes: null,
    items: [],
    cancelledAt: null,
    createdAt: faker.date.recent(),
    ...values,
  };
}
