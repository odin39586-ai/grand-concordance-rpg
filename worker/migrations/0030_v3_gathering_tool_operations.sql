-- Idempotent account-scoped gathering tool upgrade and repair operations.
CREATE TABLE IF NOT EXISTS v3_gathering_tool_operations (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,
  tool_id TEXT NOT NULL,
  operation TEXT NOT NULL CHECK(operation IN ('upgrade','repair')),
  result_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,request_id)
);
CREATE INDEX IF NOT EXISTS idx_v3_gathering_tool_operations_tool ON v3_gathering_tool_operations(user_id,tool_id,created_at);
