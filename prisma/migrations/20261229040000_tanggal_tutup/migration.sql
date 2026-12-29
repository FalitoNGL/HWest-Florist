-- Item 6 (tanggal tutup): tanggal yang ditolak di form dan server.
CREATE TABLE "ClosedDate" (
    "id" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClosedDate_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ClosedDate_date_key" ON "ClosedDate"("date");
