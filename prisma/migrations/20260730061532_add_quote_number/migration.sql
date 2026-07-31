-- Add quoteNumber as nullable first so existing rows can be backfilled.
ALTER TABLE "QuoteRequest" ADD COLUMN "quoteNumber" TEXT;

-- Backfill existing rows with a generated reference number (same shape as new ones: ORC-XXXXXX-NNN).
UPDATE "QuoteRequest"
SET "quoteNumber" = 'ORC-' || upper(substr(md5(id), 1, 6)) || '-' || lpad((floor(random() * 1000))::text, 3, '0')
WHERE "quoteNumber" IS NULL;

-- Now enforce NOT NULL + uniqueness.
ALTER TABLE "QuoteRequest" ALTER COLUMN "quoteNumber" SET NOT NULL;
CREATE UNIQUE INDEX "QuoteRequest_quoteNumber_key" ON "QuoteRequest"("quoteNumber");
