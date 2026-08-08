CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS passkey_credentials (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  public_key BLOB NOT NULL,
  counter INTEGER NOT NULL DEFAULT 0,
  transports TEXT,
  device_type TEXT,
  backed_up INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS auth_challenges (
  user_id TEXT PRIMARY KEY,
  challenge TEXT NOT NULL,
  kind TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS beans (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  origin TEXT NOT NULL,
  blend TEXT NOT NULL,
  roast_level TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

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

CREATE TABLE IF NOT EXISTS shots (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  bean_id TEXT NOT NULL,
  dose_grams REAL NOT NULL,
  grind_clicks REAL NOT NULL,
  shot_time_sec REAL NOT NULL,
  output_grams REAL NOT NULL,
  rating INTEGER NOT NULL,
  notes TEXT,
  grinder_id TEXT,
  machine_id TEXT,
  temperature TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (bean_id) REFERENCES beans(id) ON DELETE RESTRICT,
  FOREIGN KEY (grinder_id) REFERENCES grinders(id) ON DELETE SET NULL,
  FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_beans_user_created ON beans(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_grinders_user_created ON grinders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_machines_user_created ON machines(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_shots_user_created ON shots(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_shots_user_bean ON shots(user_id, bean_id);
