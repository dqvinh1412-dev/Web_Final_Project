---
id: SPEC-yumezone-complete
companions:
  - catalog-and-routes.md
  - ../spec-platform-experience/SPEC.md
  - ../spec-home-discovery/SPEC.md
  - ../spec-user-auth/SPEC.md
  - ../../planning-artifacts/ux-designs/ux-FE_Web_Project-2026-11-08/DESIGN.md
  - ../../planning-artifacts/ux-designs/ux-FE_Web_Project-2026-11-08/EXPERIENCE.md
sources: []
---

> **Canonical contract.** This SPEC and the files in `companions:` are the complete, preservation-validated contract for what to build, test, and validate. Source documents listed in frontmatter are for traceability — consult them only if you need narrative rationale or prose color this contract intentionally omits.

# YumeZone Complete Experience (Public Landing Opening, 20+ Catalog, Browse Directory & Title Detail Hub)

## Why

To mirror the complete end-to-end journey of **YumeZone (`https://yumezone.live/`)**, **Anime Sub** (`FE_Web_Project`) needs the signature cinema-dark **Public Opening Landing Page** at `/` (greeting visitors with a central instant search bar, top trending tags, and direct entry into the streaming hub), an expanded **20+ title Anime & Manga library** with official AniList HD posters and banners synced to **Neon Lakebase Postgres**, a dedicated **Browse & Advanced Filter Directory** (`/browse`), and a dedicated **Title Detail & Overview Page** (`/title/:id`) linking seamlessly into the Watch Room (`/watch/:id`) and Manga Reader (`/read/:id`).

## Capabilities

- **CAP-1**
  - **intent:** Visitors arriving at `/` experience a YumeZone-style public cinema Opening Landing Page with instant catalog search, trending keyword shortcuts, platform highlights, and direct navigation into the Home Hub or Sign In flow.
  - **success:** Visiting `/` unauthenticated renders the public Landing Page (never forcing an abrupt redirect before visitors see the brand), displays the Anime Sub headline with *Instrument Serif* accent, a central search bar showing live matching title dropdown results as the user types, clickable Top Search / Trending tags, a primary `Enter Home Hub` CTA (`/home`), `Browse Catalog` (`/browse`), and `Sign In` / `Create Account` actions in the header (switching to the user's Profile pill when already authenticated).

- **CAP-2**
  - **intent:** The platform provides an expanded library of 20+ curated Anime and Manga titles with verified AniList HD cover posters, wide cinema banners, ratings, studios, genres, airing days (`Mon`..`Sun`), full episode/chapter lists, and playable video sources.
  - **success:** All 20+ titles render across the Landing Page search, Home Hub (`/home`), Weekly Simulcast Schedule, Browse Directory (`/browse`), Title Detail (`/title/:id`), Watch Room (`/watch/:id`), and Reader Room (`/read/:id`) with verified AniList cover/banner artwork and zero broken entries.

- **CAP-3**
  - **intent:** Users can explore, filter, and sort the entire 20+ Anime & Manga catalog on a dedicated Browse Directory page (`/browse`).
  - **success:** Navigating to `/browse` allows combining filters across Media Type (`All`, `Anime`, `Manga`), Format (`All`, `TV`, `Movie`, `ONA`, `Manga`, `Manhwa`), Status (`All`, `Airing`, `Completed`, `Releasing`), Genre pills, live Search query, and Sort order (`Trending Rank`, `Highest Rated`, `Newest First`, `Title A–Z`), updating the result count and grid instantaneously with a `Reset Filters` control.

- **CAP-4**
  - **intent:** Users can open a dedicated Title Detail & Overview page (`/title/:id`) to inspect full metadata, manage watchlist tracking status, browse all episodes/chapters, read spoiler-guarded comments, and launch playback or reading.
  - **success:** Navigating to `/title/:id` renders the full-bleed banner artwork, HD poster card, rating/rank/studio/season/format badges, full synopsis, multi-status Watchlist dropdown (`Watching`, `Plan to Watch`, `Completed`, `On Hold`, `Dropped`), primary `Watch Episode` / `Read Chapter` CTA routing to `/watch/:id` or `/read/:id`, clickable episode/chapter list, Spoiler-guarded Community Comments, and Related & Recommended titles.

- **CAP-5**
  - **intent:** All YumeZone surfaces (`/`, `/home`, `/browse`, `/title/:id`, `/watch/:id`, `/read/:id`, `/profile`) connect cohesively through unified navigation bars and card links with clean post-login routing to `/home`.
  - **success:** Signing in on `/login` or completing `/auth/callback` routes the user to `/home`; unauthenticated access to `/home`, `/browse`, `/title/:id`, `/watch/:id`, `/read/:id`, or `/profile` redirects to `/login`; every navbar tab (`Home`, `Browse`, `Anime`, `Manga`, `Random`, `Profile`) and card title/button navigates cleanly with zero dead links.

- **CAP-6**
  - **intent:** The Neon Lakebase Postgres database (`media_catalog` table) is seeded with the complete 20+ title catalog so backend API queries (`GET /api/catalog`) match the frontend dataset 1:1.
  - **success:** Running `npm run db:seed` in `backend/` upserts all 20+ titles into Neon Postgres without error, and `GET /api/catalog` returns all 20 titles with their official AniList artwork and metadata.

## Constraints

- **Visual & Token Continuity:** All new surfaces (`/`, `/browse`, `/title/:id`) must adhere strictly to **Anime Sub** `DESIGN.md` Theme 04 Glacial Cyan (`#020509` Obsidian Canvas, `#0A1017` Slate Glass, `#67E8F9` / `#38BDF8` Glacial Cyan accents, `#FFFFFF` Spotlight White primary CTAs, `Inter` + *Instrument Serif* italic display accents).
- **Clean Test & Build Verification:** Updating `/` to the Public Landing Page and `/home` to the Protected Home Hub must update and pass all Vitest suites (`auth.test.tsx`, `home.test.tsx`, `platform.test.tsx`, and a new `yumezone-complete.test.tsx`), `npm run lint` (`0 errors`), and `npm run build`.
- **English Copy & Responsive Floor:** All UI copy must be in English and render cleanly with zero horizontal overflow from `360px` mobile viewports up to `1440px+` desktop.

## Non-goals

- Scraping live third-party streaming providers at runtime without user-configured proxy backends.
- Paid subscription checkout or ad-network integration.
- Native mobile (iOS/Android) binary builds.

## Success signal

- A visitor lands on `/` and sees the YumeZone-style public cinema Opening Page with live search dropdown and trending pills, clicks `Enter Home Hub` (authenticating via `/login` to land on `/home`), navigates to `/browse` to filter and sort all 20+ Anime & Manga titles with official AniList artwork, opens `/title/:id` to inspect details and launch `/watch/:id` or `/read/:id`, and all 20+ titles are seeded live in **Neon Lakebase Postgres** — verified by automated Vitest tests, ESLint, Vite production build, and live Neon DB seed output.
