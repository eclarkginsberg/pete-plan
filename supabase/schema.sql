-- ═══════════════════════════════════════
-- Pete Plan - Supabase Schema
-- Run this in the Supabase SQL editor after connecting
-- ═══════════════════════════════════════

-- Session logs: one row per logged workout
CREATE TABLE session_logs (
  session_id TEXT PRIMARY KEY,       -- e.g. "w1d1", "w3d2"
  date DATE,                         -- date the session was done
  pace TEXT,                         -- avg pace per 500m, e.g. "2:15.0"
  time TEXT,                         -- total session time, e.g. "12:30"
  spm TEXT,                          -- stroke rate, e.g. "22"
  notes TEXT,                        -- free text notes
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Settings: single row for app config
CREATE TABLE settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  baseline_pace TEXT,                -- fallback target pace
  strava_connected BOOLEAN DEFAULT FALSE,
  strava_access_token TEXT,          -- encrypted in production
  strava_refresh_token TEXT,         -- encrypted in production
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default settings row
INSERT INTO settings (id) VALUES ('default') ON CONFLICT DO NOTHING;

-- Since this is a single-user app with no auth,
-- we disable RLS for simplicity. If you add auth later,
-- enable RLS and add policies.
ALTER TABLE session_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Allow all operations (single user, no auth)
CREATE POLICY "Allow all on session_logs" ON session_logs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on settings" ON settings FOR ALL USING (true) WITH CHECK (true);
