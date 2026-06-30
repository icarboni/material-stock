-- CreateEnum
CREATE TYPE "Device" AS ENUM ('Book', 'Paper', 'Kindle', 'KLB');

-- CreateEnum
CREATE TYPE "LockType" AS ENUM ('Button', 'Ribbon');

-- CreateEnum
CREATE TYPE "ProductCount" AS ENUM ('TWELVE', 'TWENTY_FOUR');

-- CreateTable
CREATE TABLE "calendars" (
    "id" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "device" "Device" NOT NULL,
    "lockType" "LockType" NOT NULL,
    "productCount" "ProductCount" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "calendars_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "calendars_id_idx" ON "calendars"("id");

-- CreateIndex
CREATE INDEX "calendars_customerName_idx" ON "calendars"("customerName");
