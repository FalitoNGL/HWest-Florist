-- Item 3: metode bayar, pilihan DP, dan nominal DP.
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "paymentMethod" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "paymentOption" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "downPayment" DECIMAL(10,2);
