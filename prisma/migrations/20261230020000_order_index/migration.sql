-- Indeks untuk query Order yang umum: daftar terbaru, filter status, jadwal antar, dan pencarian kode.
CREATE INDEX "Order_createdAt_idx" ON "Order"("createdAt");
CREATE INDEX "Order_status_idx" ON "Order"("status");
CREATE INDEX "Order_deliveryTime_idx" ON "Order"("deliveryTime");
CREATE INDEX "Order_orderCode_idx" ON "Order"("orderCode");
