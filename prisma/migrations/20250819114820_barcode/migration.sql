/*
  Warnings:

  - You are about to drop the column `sku` on the `product_variants` table. All the data in the column will be lost.
  - Made the column `barcode` on table `product_variants` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "public"."product_variants_sku_key";

-- AlterTable
ALTER TABLE "public"."product_variants" DROP COLUMN "sku",
ALTER COLUMN "barcode" SET NOT NULL;
