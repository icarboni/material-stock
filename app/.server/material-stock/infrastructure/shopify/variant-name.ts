/** Shopify's name for the only variant of a product that has no options. */
const SINGLE_VARIANT_TITLE = "Default Title";

export function variantName(title: string | null): string {
  return !title || title === SINGLE_VARIANT_TITLE ? "Standard" : title;
}
