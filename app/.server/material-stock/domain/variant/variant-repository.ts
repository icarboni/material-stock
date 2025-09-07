import type { Variant } from "./variant";

export abstract class VariantRepository {
    abstract getVariants(): Promise<Variant[]>;
    abstract getVariantById(id: string): Promise<Variant>;
    abstract getVariantsByProductId(productId: string): Promise<Variant[]>;
    abstract createVariant(variant: Variant): Promise<Variant>;
    abstract updateVariant(variant: Variant): Promise<Variant>;
    abstract deleteVariant(id: string): Promise<void>;
    abstract variantExists(id: string): Promise<boolean>;
}