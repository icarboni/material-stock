import { env } from "~/config";
import { IShopifyAuth } from "../interfaces/shopify-auth";
import { access } from "fs";

export class ShopifyAuthService extends IShopifyAuth {
    private static accessToken: string | null = null;

    async getShopifyAccessToken(): Promise<string | null> {
        if (!ShopifyAuthService.accessToken) {
            this.fetchAccessToken()
        }
        else {
            this.checkAccessToken()
        }
        
        return ShopifyAuthService.accessToken;
    }

    private async fetchAccessToken(): Promise<void> {
        const response = await fetch(`${env.SHOPIFY.API_URL}/admin/oauth/access_token`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                client_id: env.SHOPIFY.CLIENT_KEY,
                client_secret: env.SHOPIFY.API_SECRET_KEY,
            }),
        });

        if (!response.ok) {
            throw new Error("Failed to fetch access token");
        }

        const data = await response.json();
        ShopifyAuthService.accessToken = data.access_token;
        console.log(ShopifyAuthService.accessToken);
    }

    private async checkAccessToken(): Promise<void> {
       
    }

}