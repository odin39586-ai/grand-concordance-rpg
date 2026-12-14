-- Server-owned seasonal shop purchase ledger.
CREATE TABLE IF NOT EXISTS v2_season_shop_purchases (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  season_key TEXT NOT NULL,
  item_id TEXT NOT NULL,
  purchased_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,season_key,item_id)
);
