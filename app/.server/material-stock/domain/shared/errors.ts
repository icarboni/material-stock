/** A write was attempted against data that visitors may only read. */
export class ReadOnlyModeError extends Error {
  override name = "ReadOnlyModeError";
  constructor() {
    super("The demo data is read-only.");
  }
}

/** Shopify was called from a mode that must never reach it. */
export class ShopifyDisabledError extends Error {
  override name = "ShopifyDisabledError";
  constructor() {
    super("Shopify is disabled in demo mode.");
  }
}
