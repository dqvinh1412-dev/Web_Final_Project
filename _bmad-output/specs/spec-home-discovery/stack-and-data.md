# Home Discovery Stack, Data Schema & Catalog Architecture

## Core Runtime & State Management
- **Framework & Styling:** React 19 + TypeScript (`strict`), Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React icons, and Radix UI primitives.
- **State Persistence:** Zustand (`zustand` with `persist` middleware) managing:
  - Active user session (`useAuthStore` from `src/store/authStore.ts`, `wibu_auth_session_v1`).
  - Personal Watchlist & Continue Watching/Reading state (`useCatalogStore` or `useWatchlistStore`, persisted in `localStorage` under `wibu_home_discovery_v1`).

## Media Catalog Data Model
Each catalog item (`MediaItem`) carries:
- `id`: Stable string identifier (e.g., `'solo-leveling-s2'`, `'frieren'`, `'orv-manga'`).
- `title`: English display title.
- `nativeTitle`: Japanese/Korean romaji or native subtitle.
- `kind`: `'anime' | 'manga'`.
- `format`: `'TV' | 'MOVIE' | 'ONA' | 'MANGA' | 'MANHWA'`.
- `status`: `'AIRING' | 'COMPLETED' | 'RELEASING'`.
- `releaseYear`: Number (e.g., `2026`).
- `season`: `'WINTER' | 'SPRING' | 'SUMMER' | 'FALL'`.
- `rating`: Formatted score string (e.g., `'9.4'`).
- `qualityBadge`: `'1080p HD' | '4K HDR' | 'DIGITAL'`.
- `subCount`: Number of subtitled episodes (or chapters for manga).
- `dubCount`: Number of dubbed episodes (`0` if sub-only or manga).
- `totalUnits`: Total planned episodes or chapters (optional).
- `genres`: Array of genre tags (`'Action'`, `'Dark Fantasy'`, `'Adventure'`, `'Sci-Fi'`, `'Supernatural'`, `'Romance'`, `'Thriller'`, `'Slice of Life'`).
- `studio`: Studio or serialization publisher name (e.g., `'A-1 Pictures'`, `'Madhouse'`, `'MAPPA'`, `'REDICE Studio'`).
- `synopsis`: Concise 2–3 sentence editorial description.
- `coverGradient` & `posterUrl`: High-contrast atmospheric artwork URL with deterministic CSS gradient fallback so cards never render broken images offline.
- `isSpotlight`: Boolean flagging items included in the Hero Spotlight Carousel (`CAP-1`) with `spotlightRank` (`#1 SPOTLIGHT`..`#5 SPOTLIGHT`) and `spotlightTagline`.
- `trendingRank`: Optional rank (`1`..`10`) for the Trending Now rail (`CAP-4`).
- `latestRelease`: Metadata for the Latest Episodes & Chapters feed (`CAP-5`): `{ unitNumber: number, unitLabel: string, audio: 'SUB' | 'DUB' | 'MANGA', releasedAgo: string, durationOrPages: string }`.
- `episodes`: Array of previewable episode/chapter entries (`{ number: number, title: string, duration: string, isFiller?: boolean }`) rendered inside the Quick Preview modal (`CAP-7`).

## Dual-Mode Catalog Service
- **Mock Catalog Default:** Pre-seeded deterministic dataset of 12+ anime and manga titles covering Spotlight Carousel items, Trending Top 10, Latest SUB/DUB/Manga releases, and Continue Watching/Reading items.
- **API Override:** Optional REST fetch adapter (`GET /catalog/home`) toggled via environment config while defaulting seamlessly to the in-memory/localStorage mock service for offline development, automated Vitest tests, and static Render deployments.
