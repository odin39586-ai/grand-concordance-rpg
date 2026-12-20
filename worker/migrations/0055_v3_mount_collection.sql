-- Phase 10: persistent, event-earned cosmetic mounts. Mounts never alter travel, combat or progression.
CREATE TABLE IF NOT EXISTS v3_mount_collection (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mount_id TEXT NOT NULL,
  event_id TEXT NOT NULL REFERENCES v3_named_events(event_id) ON DELETE CASCADE,
  realm_id TEXT NOT NULL CHECK(realm_id IN ('aether','verdant','pyra','tide','sky','umbra','frost')),
  boss_name TEXT NOT NULL,
  acquired_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,mount_id),
  UNIQUE(user_id,event_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_mount_collection_recent
ON v3_mount_collection(user_id,acquired_at DESC);
