/** The page of a product, optionally at one of its variants. */
export const productPath = (productId: string, variantId?: string) =>
  `/products/${encodeURIComponent(productId)}` +
  (variantId ? `#${encodeURIComponent(variantId)}` : "");

export const stockPath = (materialId: string) =>
  `/materials/${encodeURIComponent(materialId)}/stock`;

/** The planner, filled in with quantities by variant id. */
export const plannerPath = (demand: Iterable<[string, number]>) =>
  `/planner?${new URLSearchParams([...demand].map(([id, quantity]) => [id, String(quantity)]))}`;
