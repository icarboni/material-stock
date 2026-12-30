-- DropIndex
DROP INDEX "categories_id_idx";

-- DropIndex
DROP INDEX "orders_id_idx";

-- DropIndex
DROP INDEX "product_materials_id_idx";

-- DropIndex
DROP INDEX "products_id_idx";

-- DropIndex
DROP INDEX "raw_materials_id_idx";

-- DropIndex
DROP INDEX "supplier_orders_id_idx";

-- DropIndex
DROP INDEX "variants_id_idx";

-- CreateIndex
CREATE INDEX "orders_createdAt_idx" ON "orders"("createdAt");

-- CreateIndex
CREATE INDEX "product_materials_variantId_idx" ON "product_materials"("variantId");

-- CreateIndex
CREATE INDEX "product_materials_rawMaterialId_idx" ON "product_materials"("rawMaterialId");

-- CreateIndex
CREATE INDEX "raw_materials_categoryId_idx" ON "raw_materials"("categoryId");

-- CreateIndex
CREATE INDEX "supplier_orders_rawMaterialId_idx" ON "supplier_orders"("rawMaterialId");

-- CreateIndex
CREATE INDEX "variants_productId_idx" ON "variants"("productId");

