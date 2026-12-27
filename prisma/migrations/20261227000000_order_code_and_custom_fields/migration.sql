-- Migrasi aditif (development). Ditulis idempoten agar aman dijalankan pada
-- database yang skemanya sudah mengikuti schema.prisma maupun database dev
-- yang dibuat dari migrasi init lama.
-- Catatan: init_schema lama tidak sinkron dengan schema.prisma (lihat point.md).

-- 1. StoreConfig (jika belum ada)
CREATE TABLE IF NOT EXISTS "StoreConfig" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "StoreConfig_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "StoreConfig_key_key" ON "StoreConfig"("key");

-- 2. Nilai enum ProductType yang dipakai schema.prisma
ALTER TYPE "ProductType" ADD VALUE IF NOT EXISTS 'BOARD_RUSTIC';
ALTER TYPE "ProductType" ADD VALUE IF NOT EXISTS 'BOARD_ACRYLIC';
ALTER TYPE "ProductType" ADD VALUE IF NOT EXISTS 'BOUQUET_MONEY';
ALTER TYPE "ProductType" ADD VALUE IF NOT EXISTS 'BOUQUET_SNACK';
ALTER TYPE "ProductType" ADD VALUE IF NOT EXISTS 'TABLE_FLOWER';
ALTER TYPE "ProductType" ADD VALUE IF NOT EXISTS 'DECORATION';
ALTER TYPE "ProductType" ADD VALUE IF NOT EXISTS 'CUSTOM';

-- 3. Kolom baru Order (kode pesanan, data pemesan, permintaan khusus)
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "orderCode" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "customerName" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "customerPhone" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "category" "ProductType";
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "budget" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "theme" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "notes" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "Order_orderCode_key" ON "Order"("orderCode");

-- 4. OrderItem: productId opsional + itemName (untuk permintaan custom)
ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "itemName" TEXT;
ALTER TABLE "OrderItem" ALTER COLUMN "productId" DROP NOT NULL;
ALTER TABLE "OrderItem" DROP CONSTRAINT IF EXISTS "OrderItem_productId_fkey";
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'OrderItem_productId_fkey'
    ) THEN
        ALTER TABLE "OrderItem"
            ADD CONSTRAINT "OrderItem_productId_fkey"
            FOREIGN KEY ("productId") REFERENCES "Product"("id")
            ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;
