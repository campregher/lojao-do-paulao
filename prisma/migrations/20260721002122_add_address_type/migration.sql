-- AlterTable
ALTER TABLE "Address" ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'shipping';

-- CreateIndex
CREATE INDEX "Address_userId_type_idx" ON "Address"("userId", "type");
