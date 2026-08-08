-- Run against existing D1 databases
CREATE TABLE IF NOT EXISTS grinders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  brand TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS machines (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  brand TEXT,
  temperature_mode TEXT NOT NULL DEFAULT 'celsius',
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

ALTER TABLE shots ADD COLUMN grinder_id TEXT;
ALTER TABLE shots ADD COLUMN machine_id TEXT;
ALTER TABLE shots ADD COLUMN temperature TEXT;

CREATE INDEX IF NOT EXISTS idx_grinders_user_created ON grinders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_machines_user_created ON machines(user_id, created_at DESC);
