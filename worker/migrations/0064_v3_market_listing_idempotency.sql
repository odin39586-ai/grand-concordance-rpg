-- Prevent duplicate escrow-backed material listings after browser/network retries.
ALTER TABLE v3_crafting_market_listings ADD COLUMN request_key TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_v3_crafting_market_listing_request
ON v3_crafting_market_listings(seller_user_id,request_key)
WHERE request_key IS NOT NULL;
