/*
  Warnings:

  - The values [Paper,Kindle,KLB] on the enum `Device` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "public"."Device_new" AS ENUM ('Book', 'Paperwhite', 'Normal', 'Otro');
ALTER TABLE "public"."calendars" ALTER COLUMN "device" TYPE "public"."Device_new" USING ("device"::text::"public"."Device_new");
ALTER TYPE "public"."Device" RENAME TO "Device_old";
ALTER TYPE "public"."Device_new" RENAME TO "Device";
DROP TYPE "public"."Device_old";
COMMIT;
