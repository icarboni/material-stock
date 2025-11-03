-- AlterTable
ALTER TABLE "public"."calendars" ADD COLUMN     "extraProd" TEXT,
ADD COLUMN     "isPrepared" BOOLEAN NOT NULL DEFAULT false;
