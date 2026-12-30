-- Kunci katalog stabil untuk seed: produk tetap dikenali walau admin mengganti namanya.
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "catalogKey" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "Product_catalogKey_key" ON "Product"("catalogKey");

-- Isi kunci untuk produk yang sudah ada berdasarkan nama katalog saat ini.
UPDATE "Product" SET "catalogKey" = CASE "name"
    WHEN 'Papan Bunga Ucapan Selamat' THEN 'papan-ucapan-selamat'
    WHEN 'Papan Bunga Duka Cita' THEN 'papan-duka-cita'
    WHEN 'Papan Bunga Grand Opening' THEN 'papan-grand-opening'
    WHEN 'Papan Bunga Rustik' THEN 'papan-rustik'
    WHEN 'Papan Bunga Akrilik' THEN 'papan-akrilik'
    WHEN 'Standing Flower' THEN 'standing-flower'
    WHEN 'Buket Bunga Segar' THEN 'buket-segar'
    WHEN 'Buket Bunga Artifisial' THEN 'buket-artifisial'
    WHEN 'Buket Wisuda' THEN 'buket-wisuda'
    WHEN 'Buket Bunga Wisuda' THEN 'buket-wisuda'
    WHEN 'Buket Uang' THEN 'buket-uang'
    WHEN 'Buket Snack' THEN 'buket-snack'
    WHEN 'Buket Boneka' THEN 'buket-boneka'
    WHEN 'Hand Bouquet Pengantin' THEN 'hand-bouquet'
    WHEN 'Bunga Meja' THEN 'bunga-meja'
    WHEN 'Bunga Box' THEN 'bunga-box'
    WHEN 'Dekorasi Bunga' THEN 'dekorasi-bunga'
    WHEN 'Dekorasi Bunga Balon' THEN 'dekorasi-balon'
    WHEN 'Salib Bunga Artifisial' THEN 'salib-artifisial'
    WHEN 'Salib Bunga Segar' THEN 'salib-segar'
    ELSE "catalogKey"
END
WHERE "name" IN (
    'Papan Bunga Ucapan Selamat', 'Papan Bunga Duka Cita', 'Papan Bunga Grand Opening',
    'Papan Bunga Rustik', 'Papan Bunga Akrilik', 'Standing Flower',
    'Buket Bunga Segar', 'Buket Bunga Artifisial', 'Buket Wisuda', 'Buket Bunga Wisuda',
    'Buket Uang', 'Buket Snack', 'Buket Boneka', 'Hand Bouquet Pengantin',
    'Bunga Meja', 'Bunga Box', 'Dekorasi Bunga', 'Dekorasi Bunga Balon',
    'Salib Bunga Artifisial', 'Salib Bunga Segar'
);
