-- Bind co-op mission attempts to the server-issued room that owns their outcome.
ALTER TABLE v2_mission_attempts ADD COLUMN room_id TEXT;
CREATE INDEX IF NOT EXISTS v2_mission_attempts_room_idx ON v2_mission_attempts(room_id,user_id,mission_id);
