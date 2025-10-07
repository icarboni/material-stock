-- DropIndex
DROP INDEX "public"."calendars_customerName_idx";

-- CreateTable
CREATE TABLE "public"."orders" (
    "id" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "app" TEXT NOT NULL,
    "customer" JSONB NOT NULL,
    "shippingAddress" JSONB NOT NULL,
    "totalPrice" DOUBLE PRECISION NOT NULL,
    "clientName" TEXT NOT NULL,
    "shippingType" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "orders_id_idx" ON "public"."orders"("id");
