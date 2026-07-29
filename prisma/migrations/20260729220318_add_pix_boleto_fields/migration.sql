-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "boletoUrl" TEXT,
ADD COLUMN     "pixExpiresAt" TIMESTAMP(3),
ADD COLUMN     "pixQrCode" TEXT,
ADD COLUMN     "pixQrCodeBase64" TEXT;
