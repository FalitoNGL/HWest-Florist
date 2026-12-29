-- Item 4 (promo papan bunga): jumlah bonus yang diantar per item pesanan.
ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "bonusQuantity" INTEGER NOT NULL DEFAULT 0;
