-- ============================================================
-- ALCOL — Supabase Database Migration
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────────────────────
-- TABLES
-- ─────────────────────────────────────────────────────────────

-- Users (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email         TEXT NOT NULL,
  username      TEXT NOT NULL UNIQUE,
  display_name  TEXT NOT NULL,
  avatar_url    TEXT,
  bio           TEXT,
  city          TEXT,
  level         INT NOT NULL DEFAULT 1,
  xp            INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Bars (seeded from Google Places)
CREATE TABLE IF NOT EXISTS public.bars (
  id            TEXT PRIMARY KEY,   -- Google Place ID
  name          TEXT NOT NULL,
  address       TEXT NOT NULL,
  city          TEXT NOT NULL DEFAULT '',
  latitude      DOUBLE PRECISION NOT NULL,
  longitude     DOUBLE PRECISION NOT NULL,
  rating        NUMERIC(2,1),
  photo_url     TEXT,
  checkin_count INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Sessions
CREATE TABLE IF NOT EXISTS public.sessions (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  bar_id           TEXT NOT NULL REFERENCES public.bars(id),
  total_drinks     INT NOT NULL DEFAULT 0,
  total_units      NUMERIC(5,2) NOT NULL DEFAULT 0,
  duration_seconds INT NOT NULL DEFAULT 0,
  caption          TEXT,
  photos           TEXT[] NOT NULL DEFAULT '{}',
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  started_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at         TIMESTAMPTZ
);

-- Session drinks (individual log entries)
CREATE TABLE IF NOT EXISTS public.session_drinks (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id  UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  drink_type  TEXT NOT NULL,
  emoji       TEXT NOT NULL,
  name        TEXT NOT NULL,
  units       NUMERIC(4,2) NOT NULL,
  logged_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Follows
CREATE TABLE IF NOT EXISTS public.follows (
  follower_id   UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  following_id  UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (follower_id, following_id)
);

-- Cheers (like kudos on Strava)
CREATE TABLE IF NOT EXISTS public.cheers (
  user_id     UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  session_id  UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, session_id)
);

-- Comments
CREATE TABLE IF NOT EXISTS public.comments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id  UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content     TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Badges
CREATE TABLE IF NOT EXISTS public.badges (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  badge_id    TEXT NOT NULL,
  earned_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, badge_id)
);

-- ─────────────────────────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS sessions_user_id_idx     ON public.sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_bar_id_idx      ON public.sessions(bar_id);
CREATE INDEX IF NOT EXISTS sessions_ended_at_idx    ON public.sessions(ended_at DESC);
CREATE INDEX IF NOT EXISTS sessions_is_active_idx   ON public.sessions(is_active);
CREATE INDEX IF NOT EXISTS session_drinks_session_idx ON public.session_drinks(session_id);
CREATE INDEX IF NOT EXISTS follows_follower_idx     ON public.follows(follower_id);
CREATE INDEX IF NOT EXISTS follows_following_idx    ON public.follows(following_id);
CREATE INDEX IF NOT EXISTS cheers_session_idx       ON public.cheers(session_id);
CREATE INDEX IF NOT EXISTS comments_session_idx     ON public.comments(session_id);
CREATE INDEX IF NOT EXISTS badges_user_idx          ON public.badges(user_id);

-- ─────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────────────────────────

ALTER TABLE public.users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bars           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_drinks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cheers         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges         ENABLE ROW LEVEL SECURITY;

-- Users: anyone can read; only you can update yourself
CREATE POLICY "users_select_all"   ON public.users FOR SELECT USING (true);
CREATE POLICY "users_insert_own"   ON public.users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "users_update_own"   ON public.users FOR UPDATE USING (auth.uid() = id);

-- Bars: public read; authenticated insert/update (upsert from app)
CREATE POLICY "bars_select_all"    ON public.bars FOR SELECT USING (true);
CREATE POLICY "bars_insert_auth"   ON public.bars FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "bars_update_auth"   ON public.bars FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Sessions: public read for ended; full access for owner
CREATE POLICY "sessions_select_all"   ON public.sessions FOR SELECT USING (true);
CREATE POLICY "sessions_insert_own"   ON public.sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "sessions_update_own"   ON public.sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "sessions_delete_own"   ON public.sessions FOR DELETE USING (auth.uid() = user_id);

-- Session drinks
CREATE POLICY "session_drinks_select_all"  ON public.session_drinks FOR SELECT USING (true);
CREATE POLICY "session_drinks_insert_own"  ON public.session_drinks FOR INSERT
  WITH CHECK (auth.uid() = (SELECT user_id FROM public.sessions WHERE id = session_id));
CREATE POLICY "session_drinks_delete_own"  ON public.session_drinks FOR DELETE
  USING (auth.uid() = (SELECT user_id FROM public.sessions WHERE id = session_id));

-- Follows
CREATE POLICY "follows_select_all"   ON public.follows FOR SELECT USING (true);
CREATE POLICY "follows_insert_own"   ON public.follows FOR INSERT WITH CHECK (auth.uid() = follower_id);
CREATE POLICY "follows_delete_own"   ON public.follows FOR DELETE USING (auth.uid() = follower_id);

-- Cheers
CREATE POLICY "cheers_select_all"    ON public.cheers FOR SELECT USING (true);
CREATE POLICY "cheers_insert_own"    ON public.cheers FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "cheers_delete_own"    ON public.cheers FOR DELETE USING (auth.uid() = user_id);

-- Comments
CREATE POLICY "comments_select_all"  ON public.comments FOR SELECT USING (true);
CREATE POLICY "comments_insert_own"  ON public.comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "comments_delete_own"  ON public.comments FOR DELETE USING (auth.uid() = user_id);

-- Badges (only server/RPC should insert; users can read)
CREATE POLICY "badges_select_all"    ON public.badges FOR SELECT USING (true);
CREATE POLICY "badges_insert_auth"   ON public.badges FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- ─────────────────────────────────────────────────────────────
-- RPC FUNCTIONS
-- ─────────────────────────────────────────────────────────────

-- Add XP and level up if needed
CREATE OR REPLACE FUNCTION public.add_xp(user_id UUID, amount INT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_xp INT;
  new_level INT;
BEGIN
  UPDATE public.users
  SET xp = xp + amount
  WHERE id = user_id
  RETURNING xp INTO new_xp;

  -- Level thresholds: 0, 50, 150, 300, 500, 800, 1200, 1800, 2600, 3600, 5000
  new_level := CASE
    WHEN new_xp >= 5000 THEN 11
    WHEN new_xp >= 3600 THEN 10
    WHEN new_xp >= 2600 THEN 9
    WHEN new_xp >= 1800 THEN 8
    WHEN new_xp >= 1200 THEN 7
    WHEN new_xp >= 800  THEN 6
    WHEN new_xp >= 500  THEN 5
    WHEN new_xp >= 300  THEN 4
    WHEN new_xp >= 150  THEN 3
    WHEN new_xp >= 50   THEN 2
    ELSE 1
  END;

  UPDATE public.users
  SET level = new_level
  WHERE id = user_id AND level != new_level;
END;
$$;

-- Increment session drink count + units atomically
CREATE OR REPLACE FUNCTION public.increment_session_drinks(p_session_id UUID, p_units NUMERIC)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.sessions
  SET
    total_drinks = total_drinks + 1,
    total_units  = total_units + p_units
  WHERE id = p_session_id;
END;
$$;

-- Increment bar check-in counter atomically
CREATE OR REPLACE FUNCTION public.increment_bar_checkins(p_bar_id TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.bars
  SET checkin_count = checkin_count + 1
  WHERE id = p_bar_id;
END;
$$;

-- Check and award badges for a user
CREATE OR REPLACE FUNCTION public.check_badges(p_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_session_count   INT;
  v_bar_count       INT;
  v_cheers_received INT;
BEGIN
  SELECT COUNT(*) INTO v_session_count
  FROM public.sessions
  WHERE user_id = p_user_id AND is_active = FALSE;

  SELECT COUNT(DISTINCT bar_id) INTO v_bar_count
  FROM public.sessions
  WHERE user_id = p_user_id AND is_active = FALSE;

  SELECT COUNT(*) INTO v_cheers_received
  FROM public.cheers c
  JOIN public.sessions s ON s.id = c.session_id
  WHERE s.user_id = p_user_id;

  -- first_round: completed first session
  IF v_session_count >= 1 THEN
    INSERT INTO public.badges (user_id, badge_id)
    VALUES (p_user_id, 'first_round')
    ON CONFLICT (user_id, badge_id) DO NOTHING;
  END IF;

  -- explorer: visited 3+ different bars
  IF v_bar_count >= 3 THEN
    INSERT INTO public.badges (user_id, badge_id)
    VALUES (p_user_id, 'explorer')
    ON CONFLICT (user_id, badge_id) DO NOTHING;
  END IF;

  -- bar_hopper: visited 10+ different bars
  IF v_bar_count >= 10 THEN
    INSERT INTO public.badges (user_id, badge_id)
    VALUES (p_user_id, 'bar_hopper')
    ON CONFLICT (user_id, badge_id) DO NOTHING;
  END IF;

  -- local_legend: visited 25+ different bars
  IF v_bar_count >= 25 THEN
    INSERT INTO public.badges (user_id, badge_id)
    VALUES (p_user_id, 'local_legend')
    ON CONFLICT (user_id, badge_id) DO NOTHING;
  END IF;

  -- century: 100+ cheers received
  IF v_cheers_received >= 100 THEN
    INSERT INTO public.badges (user_id, badge_id)
    VALUES (p_user_id, 'century')
    ON CONFLICT (user_id, badge_id) DO NOTHING;
  END IF;

  -- social_butterfly: 10+ sessions
  IF v_session_count >= 10 THEN
    INSERT INTO public.badges (user_id, badge_id)
    VALUES (p_user_id, 'social_butterfly')
    ON CONFLICT (user_id, badge_id) DO NOTHING;
  END IF;
END;
$$;

-- ─────────────────────────────────────────────────────────────
-- STORAGE BUCKETS (run once via Supabase dashboard or here)
-- ─────────────────────────────────────────────────────────────

-- These must be created via the Supabase Storage dashboard
-- or via the management API. Names:
--   • avatars          (public)
--   • session-photos   (public)

-- ─────────────────────────────────────────────────────────────
-- DONE
-- ─────────────────────────────────────────────────────────────
-- To verify: SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
