---
id: SPEC-yumezone-parity
companions:
  - event-parity-matrix.md
  - ../spec-yumezone-complete/SPEC.md
  - ../spec-platform-experience/SPEC.md
  - ../spec-home-discovery/SPEC.md
  - ../spec-user-auth/SPEC.md
  - ../../planning-artifacts/ux-designs/ux-FE_Web_Project-2026-11-08/DESIGN.md
  - ../../planning-artifacts/ux-designs/ux-FE_Web_Project-2026-11-08/EXPERIENCE.md
sources: []
---

> **Canonical contract.** This SPEC and the files in `companions:` are the complete, preservation-validated contract for what to build, test, and validate. Source documents listed in frontmatter are for traceability — consult them only if you need narrative rationale or prose color this contract intentionally omits.

# YumeZone Complete Click-Event & App Shell Parity (`Anime Sub`)

## Why

While **Anime Sub** already implements the YumeZone-style Landing Page (`/`), Discovery Hub (`/home`), Browse Directory (`/browse`), Title Detail (`/title/:id`), Watch Room (`/watch/:id`), Manga Reader (`/read/:id`), and Profile Hub (`/profile`), several signature YumeZone interactive surfaces and click events — including the collapsible left App Shell sidebar, `Ctrl+K` Global Search, `JP / EN` title switching, dedicated Manga Hub (`/manga`), full Weekly Schedule (`/schedule`), Watch Together (`/party`), Community Forum (`/community`), Leaderboard (`/leaderboard`), Torrent Aggregator (`/torrents`), and 6-tab Settings (`/settings`) — are missing or simplified. Achieving 100% click-event parity ensures every button, menu link, badge, and interaction behaves identically to `https://yumezone.live/` while maintaining `ProtectedRoute` authentication security.

## Capabilities

- **CAP-1**
  - **intent:** Authenticated users navigate all internal surfaces through a unified YumeZone Main App Shell featuring a collapsible Left Sidebar, `Ctrl+K` Global Command Search modal, `JP / EN` title language switch, and Notifications menu.
  - **success:** Every internal route renders the collapsible Left Sidebar (`Home`, `Browse`, `Manga`, `Schedule`, `WatchTogether`, `Community`, `Leaderboard`, `Torrent`, `Watchlist`, `Settings`, plus `Expand`/`Collapse` toggle); pressing `Ctrl+K` or clicking the global search trigger opens the live command palette searching all 20+ titles; clicking `JP / EN` toggles display titles between Romaji and English; clicking the Notifications bell reveals alerts with a `Mark all read` action.

- **CAP-2**
  - **intent:** Users can explore a dedicated Manga Discovery Hub (`/manga`) featuring a Trending Manga carousel, quick genre pills, `18+ Blur` toggle, and Most Followed / Latest Updates grids.
  - **success:** Clicking `Manga` in the Landing Page or Sidebar opens `/manga`, displaying only manga/manhwa titles with working carousel navigation, genre filtering, `18+ Blur` toggle, and direct links to `/title/:id` and `/read/:id`.

- **CAP-3**
  - **intent:** Users can inspect a dedicated Weekly Airing Schedule page (`/schedule`) with `Mon`–`Sun` tabs, format filters, keyword search, and `Timeline` vs `Grid` view switching.
  - **success:** Clicking `Schedule` opens `/schedule`, allowing users to switch weekdays (`Mon`..`Sun`), filter by format (`All`, `My List`, `TV`, `Movie`, `ONA`, `Manga`), search scheduled releases, and toggle between `Timeline` and `Grid` layouts.

- **CAP-4**
  - **intent:** Users can host or join synchronized viewing rooms on the dedicated Watch Together page (`/party`) with room codes (`YUME-XXXX`), playback sync controls, and live room chat & emoji reactions.
  - **success:** Clicking `WatchTogether` / `Party` (or `Watch Together` inside `/watch/:id`) opens `/party`; users can host a new room selecting any anime & episode (generating a `YUME-XXXX` room code), join an active party room, toggle synced play/pause state, and send live chat messages or emoji reactions inside the room.

- **CAP-5**
  - **intent:** Users can participate in the Community Forum (`/community`) and browse the Gamification Rankings Leaderboard (`/leaderboard`).
  - **success:** On `/community`, users can filter threads by category (`All`, `General`, `Discussion`, `Anime`, `Theories`, `News`, `Suggestions`), sort by `Hot`/`New`/`Top`, publish a new post, and upvote posts (persisted in Zustand); on `/leaderboard`, users can switch between `Top Watchers` and `Top Anime` across `Daily`/`Weekly`/`Monthly`/`All Time` periods showing XP, Levels, Rank Tiers, and Watch Streaks.

- **CAP-6**
  - **intent:** Users can search, filter, and copy Magnet links from a dedicated Torrent & DDL Aggregator page (`/torrents`).
  - **success:** Navigating to `/torrents` displays indexed anime releases across `Nyaa`, `SubsPlease`, and `AnimeTosho`; users can filter by source, quality (`1080p`, `4K`, `720p`), and search query, and clicking `Copy Magnet` displays an immediate `"Copied"` confirmation state.

- **CAP-7**
  - **intent:** Users can configure account preferences, title language, playback defaults, tracker connections, and local storage from a 6-tab Settings Hub (`/settings`).
  - **success:** Navigating to `/settings` renders all 6 YumeZone tabs (`Profile`, `Preferences`, `Appearance`, `Connections`, `Security`, `Danger Zone`), allowing users to toggle `JP / EN` titles, `Auto-Next`, `Skip Intro`, `18+ Blur`, trigger AniList/MAL sync, or reset local catalog data with immediate persistence.

- **CAP-8**
  - **intent:** Every clickable link, genre pill, card poster, and action button across `/` (Landing), `/home`, `/browse`, `/title/:id`, and `/watch/:id` routes cleanly to its matching YumeZone destination with zero dead links or 404s.
  - **success:** Clicking Landing Page top nav links (`Home`, `Browse`, `Manga`, `Community`, `Party`, `Torrent`, `Watchlist`, `Login`), hero genre pills (`/browse?genre=...`), `Watch Together` on `/watch/:id` (`/party?anime=...`), or any card poster navigates cleanly to the exact target page without 404 errors.

## Constraints

- **ProtectedRoute Security Preserved:** All internal App Shell routes (`/home`, `/browse`, `/manga`, `/schedule`, `/party`, `/community`, `/leaderboard`, `/torrents`, `/title/:id`, `/watch/:id`, `/read/:id`, `/profile`, `/settings`) remain guarded by `ProtectedRoute` redirecting unauthenticated visitors to `/login`.
- **100% Backward Compatibility:** All 17 existing Vitest tests across `auth.test.tsx`, `home.test.tsx`, `platform.test.tsx`, and `yumezone-complete.test.tsx` must continue passing without regression alongside the new parity test suite.
- **Visual & Brand Consistency:** All new surfaces use the **Anime Sub** brand and dark-cinema aesthetic (`#020509` / `#000000` canvas, `#0A1017` Slate Glass, `#67E8F9` / `#38BDF8` Glacial Cyan accents, `#FFFFFF` primary CTAs, English UI copy, zero horizontal overflow from `360px` to `1440px+`).

## Non-goals

- Running external WebSocket relay clusters for cross-device real-time video sync.
- Performing in-browser BitTorrent P2P file downloads.
- Injecting third-party popunder ad scripts.

## Success signal

- An authenticated user navigates every sidebar destination (`/home`, `/browse`, `/manga`, `/schedule`, `/party`, `/community`, `/leaderboard`, `/torrents`, `/profile`, `/settings`), triggers `Ctrl+K` search and `JP / EN` title switching, hosts a `YUME-XXXX` Watch Party and sends chat, creates & upvotes a Community post, inspects Leaderboard rankings, copies a Torrent Magnet URI, and configures Settings — verified by passing Vitest suites, zero ESLint errors, and a clean Vite production build.
