/*
  Warnings:

  - Added the required column `shippingPrice` to the `orders` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."orders" ADD COLUMN     "shippingPrice" DOUBLE PRECISION NOT NULL;
