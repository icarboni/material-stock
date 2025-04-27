export abstract class IShopifyAuth {
    abstract getShopifyAccessToken(): Promise<string | null>;
}