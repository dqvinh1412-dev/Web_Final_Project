-- =============================================================================
-- ANIME SUB — POSTGRESQL DATABASE SCHEMA & SEED SCRIPT
-- Dùng để chạy trực tiếp trong pgAdmin 4, DBeaver, Neon.tech, hoặc Supabase SQL Editor
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. BẢNG USERS (SPEC-user-auth CAP-1, CAP-2, CAP-3, CAP-6)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  provider VARCHAR(32) NOT NULL DEFAULT 'credentials',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. BẢNG PASSWORD_RESET_TOKENS (SPEC-user-auth CAP-5, CAP-7)
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token VARCHAR(128) UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. BẢNG MEDIA_CATALOG (SPEC-home-discovery & SPEC-platform-experience)
CREATE TABLE IF NOT EXISTS media_catalog (
  id VARCHAR(100) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  native_title VARCHAR(255) NOT NULL,
  kind VARCHAR(20) NOT NULL CHECK (kind IN ('anime', 'manga')),
  format VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL,
  release_year INT NOT NULL,
  season VARCHAR(20) NOT NULL,
  rating VARCHAR(10) NOT NULL,
  quality_badge VARCHAR(30) NOT NULL,
  sub_count INT NOT NULL DEFAULT 0,
  dub_count INT NOT NULL DEFAULT 0,
  genres TEXT[] NOT NULL DEFAULT '{}',
  studio VARCHAR(120) NOT NULL,
  synopsis TEXT NOT NULL,
  accent_gradient VARCHAR(120) NOT NULL,
  poster_url TEXT NOT NULL,
  banner_url TEXT NOT NULL,
  video_source JSONB NOT NULL,
  airing_day VARCHAR(10) NOT NULL,
  airing_time_jst VARCHAR(30) NOT NULL,
  is_spotlight BOOLEAN NOT NULL DEFAULT FALSE,
  spotlight_rank INT,
  spotlight_label VARCHAR(120),
  trending_rank INT NOT NULL,
  latest_release JSONB NOT NULL,
  episodes JSONB NOT NULL,
  manga_pages JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. BẢNG USER_WATCHLIST_PROGRESS (Watchlist 5 trạng thái & Continue Watching)
CREATE TABLE IF NOT EXISTS user_watchlist_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  media_id VARCHAR(100) NOT NULL REFERENCES media_catalog(id) ON DELETE CASCADE,
  in_watchlist BOOLEAN NOT NULL DEFAULT TRUE,
  tracking_status VARCHAR(32) NOT NULL DEFAULT 'plan_to_watch'
    CHECK (tracking_status IN ('watching', 'plan_to_watch', 'completed', 'on_hold', 'dropped')),
  current_unit INT NOT NULL DEFAULT 1,
  progress_percent INT NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  badge VARCHAR(40) NOT NULL DEFAULT '1080p SUB',
  meta VARCHAR(120) NOT NULL DEFAULT 'Episode 1',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, media_id)
);

-- 5. BẢNG MEDIA_COMMENTS (Bình luận tập/chương có chống lộ Spoiler)
CREATE TABLE IF NOT EXISTS media_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id VARCHAR(100) NOT NULL REFERENCES media_catalog(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  author_name VARCHAR(120) NOT NULL,
  unit_label VARCHAR(60) NOT NULL,
  content TEXT NOT NULL,
  is_spoiler BOOLEAN NOT NULL DEFAULT FALSE,
  likes INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_catalog_kind ON media_catalog(kind);
CREATE INDEX IF NOT EXISTS idx_media_catalog_airing_day ON media_catalog(airing_day);
CREATE INDEX IF NOT EXISTS idx_watchlist_user_status ON user_watchlist_progress(user_id, tracking_status);
CREATE INDEX IF NOT EXISTS idx_comments_media_created ON media_comments(media_id, created_at DESC);
