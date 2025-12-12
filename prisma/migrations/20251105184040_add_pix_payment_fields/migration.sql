-- Add PIX payment fields to Order table
ALTER TABLE "Order" ADD COLUMN "paymentMethod" TEXT NOT NULL DEFAULT 'STRIPE';
ALTER TABLE "Order" ADD COLUMN "pixQrCodeId" TEXT;
ALTER TABLE "Order" ADD COLUMN "pixBrCode" TEXT;
ALTER TABLE "Order" ADD COLUMN "pixBrCodeBase64" TEXT;
ALTER TABLE "Order" ADD COLUMN "pixExpiresAt" TIMESTAMP(3);
ALTER TABLE "Order" ADD COLUMN "customerPhone" TEXT;

-- Make stripeSessionId nullable since PIX orders won't have one
-- Note: SQLite doesn't support direct ALTER COLUMN, so we'll skip this
-- The schema already defines it as optional with String?

-- Create unique index for pixQrCodeId
CREATE UNIQUE INDEX "Order_pixQrCodeId_key" ON "Order"("pixQrCodeId");
