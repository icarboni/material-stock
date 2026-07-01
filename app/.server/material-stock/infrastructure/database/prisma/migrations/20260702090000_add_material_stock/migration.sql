-- Track on-hand stock and a reorder threshold per raw material.
ALTER TABLE "raw_materials" ADD COLUMN "stock" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "raw_materials" ADD COLUMN "reorderPoint" INTEGER NOT NULL DEFAULT 10;
