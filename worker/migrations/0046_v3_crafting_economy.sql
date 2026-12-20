-- Phase 8: verified crafting stations, material refining and escrow-backed player trading.
CREATE TABLE IF NOT EXISTS v3_crafting_station_visits (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  station_id TEXT NOT NULL,
  realm_id TEXT NOT NULL,
  visited_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,station_id)
);
CREATE INDEX IF NOT EXISTS v3_crafting_station_visits_realm_idx ON v3_crafting_station_visits(user_id,realm_id);
CREATE TABLE IF NOT EXISTS v3_refining_requests (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,
  recipe_id TEXT NOT NULL,
  result_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,request_id)
);
CREATE TABLE IF NOT EXISTS v3_crafting_market_listings (
  id TEXT PRIMARY KEY,
  seller_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  material_id TEXT NOT NULL,
  grade TEXT NOT NULL CHECK(grade IN ('common','uncommon','rare','epic','legendary','supreme','special')),
  quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 100),
  price_wood INTEGER NOT NULL DEFAULT 0 CHECK(price_wood >= 0),
  price_stone INTEGER NOT NULL DEFAULT 0 CHECK(price_stone >= 0),
  price_essence INTEGER NOT NULL DEFAULT 0 CHECK(price_essence >= 0),
  status TEXT NOT NULL CHECK(status IN ('open','completed','cancelled')),
  created_at INTEGER NOT NULL,
  completed_at INTEGER,
  buyer_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  CHECK(price_wood+price_stone+price_essence > 0)
);
CREATE INDEX IF NOT EXISTS v3_crafting_market_open_idx ON v3_crafting_market_listings(status,created_at DESC);
CREATE INDEX IF NOT EXISTS v3_crafting_market_seller_idx ON v3_crafting_market_listings(seller_user_id,status);
CREATE TABLE IF NOT EXISTS v3_market_purchase_requests (
  buyer_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,
  listing_id TEXT NOT NULL REFERENCES v3_crafting_market_listings(id) ON DELETE CASCADE,
  result_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(buyer_user_id,request_id),
  UNIQUE(buyer_user_id,listing_id)
);
