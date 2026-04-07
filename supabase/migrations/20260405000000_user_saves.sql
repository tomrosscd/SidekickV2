-- ─────────────────────────────────────────────────────────────────────────────
-- user_saves
-- Bookmarked prompts and skills per user.
-- One row per user × item_type × item_id.
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS user_saves (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type   text        NOT NULL CHECK (item_type IN ('prompt', 'skill')),
  item_id     uuid        NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_type, item_id)
);

ALTER TABLE user_saves ENABLE ROW LEVEL SECURITY;

-- Each user can only see their own saves
CREATE POLICY "user_saves_select_own" ON user_saves
  FOR SELECT USING (auth.uid() = user_id);

-- Each user can only insert their own saves
CREATE POLICY "user_saves_insert_own" ON user_saves
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Each user can only delete their own saves
CREATE POLICY "user_saves_delete_own" ON user_saves
  FOR DELETE USING (auth.uid() = user_id);

-- Index for fast per-user lookups
CREATE INDEX IF NOT EXISTS user_saves_user_idx ON user_saves (user_id, item_type);
