import type { ProductRepository } from "~/.server/material-stock/domain/product/product-repository";
import { db } from "../../prisma/client";
import { ProductSchema, type Product } from "~/.server/material-stock/domain/product/product";
import { injectable } from "inversify";
import type { ProductWithVariants } from "~/.server/material-stock/domain/product/product-with-variants";

@injectable()
export class PrismaProductRepository implements ProductRepository {
    async getProducts(): Promise<Product[]> {
        const products = await db.product.findMany();
        const parsedProduct = products.map((product: Product) => (
            ProductSchema.parse(product)
        ));
        return parsedProduct;
    }

    async getProductsWithVariants(): Promise<ProductWithVariants[]> {
        const products = await db.product.findMany({
            include: {
                Variant: true,
            },
        });
        console.log("Products with variants:", products);
        return products.map((product) => ({
            ...ProductSchema.parse(product),
            variants: product.Variant.map((variant) => ({
                id: variant.id,
                name: variant.name,
                price: variant.price,
                createdAt: variant.createdAt,
                updatedAt: variant.updatedAt,
            })),
        }));
    }

    async getProductById(id: string): Promise<Product> {
        const product = await db.product.findUnique({
            where: { id },
        });
        if (!product) {
            throw new Error(`Product with id ${id} not found`);
        }
        return ProductSchema.parse(product);
    }

    async createProduct(product: Product): Promise<Product> {
        const createdProduct = await db.product.create({
            data: product
        });
        return ProductSchema.parse(createdProduct);
    }

    async updateProduct(product: Product): Promise<Product> {
        const updatedProduct = await db.product.update({
            where: { id: product.id },
            data: product,
        });
        return ProductSchema.parse(updatedProduct);
    }

    async deleteProduct(id: string): Promise<void> {
        await db.product.delete({
            where: { id },
        });
    }

    async productExists(id: string): Promise<boolean> {
        const product = await db.product.findUnique({
            where: { id },
        });
        return !!product;
    }
}