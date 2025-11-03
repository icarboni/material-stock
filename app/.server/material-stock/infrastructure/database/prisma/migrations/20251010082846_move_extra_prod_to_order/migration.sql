/*
  Warnings:

  - You are about to drop the column `extraProd` on the `calendars` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."calendars" DROP COLUMN "extraProd";

-- AlterTable
ALTER TABLE "public"."orders" ADD COLUMN     "extraProd" TEXT;
