-- Item 5 (diantar atau ambil di toko): cara penerimaan dan titik peta alamat antar.
CREATE TYPE "Fulfillment" AS ENUM ('DELIVERY', 'PICKUP');

ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "fulfillment" "Fulfillment" NOT NULL DEFAULT 'DELIVERY';
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "deliveryLatitude" DOUBLE PRECISION;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "deliveryLongitude" DOUBLE PRECISION;
