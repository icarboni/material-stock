-- CreateTable
CREATE TABLE "public"."calendar_expenses" (
    "id" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "description" TEXT NOT NULL,
    "only24" BOOLEAN NOT NULL,
    "isPackaging" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "calendar_expenses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "calendar_expenses_id_idx" ON "public"."calendar_expenses"("id");
