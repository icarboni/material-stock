/*
  Warnings:

  - You are about to drop the column `customerName` on the `calendars` table. All the data in the column will be lost.
  - Added the required column `calendarName` to the `calendars` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orderId` to the `calendars` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."calendars" DROP COLUMN "customerName",
ADD COLUMN     "calendarName" TEXT NOT NULL,
ADD COLUMN     "orderId" TEXT NOT NULL;
