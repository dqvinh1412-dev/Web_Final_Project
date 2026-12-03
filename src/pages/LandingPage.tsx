import {
  ArrowRight,
  BookOpen,
  Layers,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BrandWordmark } from '../components/ui/auth-primitives'
import { CATALOG_ITEMS } from '../services/catalogData'
import { useAuthStore } from '../store/authStore'

export function LandingPage() {
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const user = useAuthStore((s) => s.user)

  const [query, setQuery] = useState('')
  const [showSearchBar, setShowSearchBar] = useState(false)
  const [showStorageBanner, setShowStorageBanner] = useState(() => {
    try {
      return localStorage.getItem('wibu_storage_notice_ack') !== '1'
    } catch {
      return true
    }
  })

  const matchingTitles = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return CATALOG_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.nativeTitle.toLowerCase().includes(q) ||
        item.studio.toLowerCase().includes(q) ||
        item.genres.some((g) => g.toLowerCase().includes(q)),
    ).slice(0, 6)
  }, [query])

  // 4-card Trending Showcase matching YumeZone's exact 4-column grid
  const trendingCards = useMemo(() => CATALOG_ITEMS.slice(0, 4), [])

  const handleDismissStorageBanner = () => {
    setShowStorageBanner(false)
    try {
      localStorage.setItem('wibu_storage_notice_ack', '1')
    } catch {
      // ignore storage quota errors
    }
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (matchingTitles.length > 0) {
      navigate(`/title/${matchingTitles[0].id}`)
      return
    }
    navigate(
      query.trim()
        ? `/browse?q=${encodeURIComponent(query.trim())}`
        : '/browse',
    )
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#FFFFFF] selection:bg-[#67E8F9]/30 selection:text-white">
      {/* 1. FIXED TRANSPARENT HEADER — 1:1 YumeZone Structure */}
      <header className="fixed left-0 right-0 top-0 z-50 bg-gradient-to-b from-black/85 via-black/45 to-transparent backdrop-blur-[2px]">
        <div className="mx-auto flex h-[74px] max-w-[1400px] items-center justify-between gap-4 px-6 md:px-16 lg:px-24">
          <Link to="/" className="shrink-0">
            <BrandWordmark />
          </Link>

          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-4 text-xs font-semibold text-zinc-300 md:flex"
          >
            <Link to="/home" className="auth-transition hover:text-white">
              Home
            </Link>
            <span className="text-zinc-700" aria-hidden="true">
              ·
            </span>
            <Link to="/browse" className="auth-transition hover:text-white">
              Browse
            </Link>
            <span className="text-zinc-700" aria-hidden="true">
              ·
            </span>
            <Link to="/manga" className="auth-transition hover:text-white">
              Manga
            </Link>
            <span className="text-zinc-700" aria-hidden="true">
              ·
            </span>
            <Link to="/schedule" className="auth-transition hover:text-white">
              Schedule
            </Link>
            <span className="text-zinc-700" aria-hidden="true">
              ·
            </span>
            <Link to="/party" className="auth-transition hover:text-white">
              WatchTogether
            </Link>
            <span className="text-zinc-700" aria-hidden="true">
              ·
            </span>
            <Link to="/community" className="auth-transition hover:text-white">
              Community
            </Link>
            <span className="text-zinc-700" aria-hidden="true">
              ·
            </span>
            <Link to="/torrents" className="auth-transition hover:text-white">
              Torrent
            </Link>
            <span className="text-zinc-700" aria-hidden="true">
              ·
            </span>
            <Link to="/profile" className="auth-transition hover:text-white">
              Watchlist
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowSearchBar((v) => !v)}
              aria-label="Toggle quick search"
              className="auth-transition flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-300 hover:border-white/25 hover:text-white"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {isAuthenticated && user ? (
              <Link
                to="/home"
                className="auth-transition inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/15"
              >
                <span>{user.fullName.split(' ')[0]}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="auth-transition inline-flex h-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 text-xs font-bold text-white hover:border-white/25 hover:bg-white/10"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION (100vh) — Exact YumeZone Opening Layout */}
      <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-6 pt-24 pb-16">
        {/* Monochrome Desaturated Full-Bleed Anime Collage Backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <div className="grid h-full w-full scale-105 grid-cols-3 gap-0 opacity-30 grayscale brightness-50">
            <img
              src={CATALOG_ITEMS[1].posterUrl}
              alt=""
              className="h-full w-full object-cover"
            />
            <img
              src={CATALOG_ITEMS[0].bannerUrl || CATALOG_ITEMS[0].posterUrl}
              alt=""
              className="h-full w-full object-cover"
            />
            <img
              src={CATALOG_ITEMS[3].posterUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/35 to-black" />
          <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-black to-transparent" />
        </div>

        {/* Centered Hero Content */}
        <div className="relative z-10 mx-auto flex max-w-[1100px] flex-col items-center space-y-8 text-center">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-300 backdrop-blur-md">
            ANIME · MANGA · TRACKING
          </div>

          {/* Exact YumeZone Bold Uppercase + Instrument Serif Italic Display Headline */}
          <h1 className="max-w-4xl text-4xl font-black leading-[1.04] tracking-[-0.03em] text-white sm:text-6xl md:text-7xl lg:text-[82px]">
            WATCH ANIME.{' '}
            <span className="font-serif-accent font-normal text-zinc-300">
              READ MANGA.
            </span>{' '}
            TRACK EVERYTHING.
          </h1>

          {/* Subtitle */}
          <p className="max-w-2xl text-xs font-medium leading-relaxed text-zinc-300 sm:text-sm md:text-base">
            Stream thousands of series in HD with instant multi-server switching,
            read manga in custom reader modes, and sync your watchlist with
            AniList.
          </p>

          {/* Primary & Secondary Action Buttons */}
          <div className="flex w-full flex-col items-center justify-center gap-4 pt-2 sm:w-auto sm:flex-row">
            <Link
              to="/home"
              className="auth-transition inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-white px-10 text-xs font-extrabold text-black shadow-[0_0_24px_rgba(255,255,255,0.18)] hover:bg-zinc-100 sm:w-auto sm:text-sm"
            >
              <span>Start Watching</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              to="/manga"
              className="auth-transition inline-flex h-[52px] w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 px-10 text-xs font-bold text-white backdrop-blur-md hover:border-white/25 hover:bg-white/10 sm:w-auto sm:text-sm"
            >
              Explore Manga
            </Link>
          </div>

          {/* Sleek Expandable / Inline Instant Search Box */}
          <form
            onSubmit={handleSearchSubmit}
            className={`relative mx-auto w-full max-w-xl transition-all ${
              showSearchBar || query ? 'mt-4 opacity-100' : 'mt-2 opacity-85 hover:opacity-100'
            }`}
          >
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/75 px-3.5 py-2 backdrop-blur-md focus-within:border-white/30">
              <Search
                className="h-4 w-4 shrink-0 text-zinc-400"
                aria-hidden="true"
              />
              <input
                type="search"
                role="searchbox"
                aria-label="Search anime or manga on Anime Sub"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Quick search 20+ titles (Solo Leveling, One Piece, Berserk)..."
                className="h-8 w-full bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none sm:text-sm"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear landing search"
                  className="cursor-pointer rounded-full p-1 text-zinc-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            {query.trim() ? (
              <div
                aria-label="Instant search results"
                className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/95 text-left shadow-2xl backdrop-blur-xl"
              >
                {matchingTitles.length === 0 ? (
                  <p className="p-4 text-center text-xs text-zinc-400">
                    No titles found for “{query}”.
                  </p>
                ) : (
                  <ul className="divide-y divide-zinc-900">
                    {matchingTitles.map((item) => (
                      <li key={item.id}>
                        <Link
                          to={`/title/${item.id}`}
                          className="auth-transition flex items-center gap-3 p-3 hover:bg-zinc-900/80"
                        >
                          <img
                            src={item.posterUrl}
                            alt={item.title}
                            className="h-12 w-9 shrink-0 rounded border border-zinc-800 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-white sm:text-sm">
                              {item.title}
                            </p>
                            <p className="truncate text-[11px] text-zinc-400">
                              {item.format} · {item.releaseYear} · {item.studio}
                            </p>
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                            {item.format}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </form>
        </div>
      </section>

      {/* 3. TRENDING SECTION — Exact 4-Card Monochrome-to-Color Grid */}
      <section
        aria-label="Trending on Anime Sub"
        className="border-t border-zinc-950 bg-black py-24 md:py-32"
      >
        <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
          <div className="mb-14 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[3px] text-zinc-400">
                RECOMMENDED
              </p>
              <h2 className="text-2xl font-medium tracking-tight text-white md:text-4xl">
                Trending on{' '}
                <span className="font-serif-accent text-zinc-300">
                  Anime Sub
                </span>
              </h2>
            </div>

            <Link
              to="/browse"
              className="auth-transition inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white"
            >
              <span>View Full Catalog</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-8 lg:grid-cols-4">
            {trendingCards.map((item) => (
              <Link
                key={item.id}
                to={`/title/${item.id}`}
                className="auth-transition group overflow-hidden rounded-2xl border border-zinc-900 bg-zinc-950/20 hover:border-zinc-800"
              >
                <div className="aspect-[2/3] w-full overflow-hidden bg-zinc-900">
                  <img
                    src={item.posterUrl}
                    alt={item.title}
                    className="h-full w-full object-cover opacity-65 grayscale transition-all duration-500 group-hover:scale-105 group-hover:opacity-95 group-hover:grayscale-0"
                  />
                </div>
                <div className="space-y-1 p-5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                    {item.format}
                  </p>
                  <h3 className="line-clamp-1 text-sm font-bold text-white">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. EDITORIAL VALUE-PROPOSITION STATEMENT */}
      <section className="border-t border-zinc-950 bg-black py-24 md:py-32">
        <div className="mx-auto max-w-[1000px] space-y-12 px-8 text-center text-2xl font-medium leading-relaxed text-[#b8b8be] md:text-4xl">
          <p>
            A unified platform where{' '}
            <span className="font-semibold text-white">streaming, reading,</span>{' '}
            and <span className="font-semibold text-white">tracking</span> flow
            seamlessly — built for{' '}
            <span className="font-semibold text-white">speed</span> and zero
            distractions.
          </p>
          <p>
            Reliable <span className="font-semibold text-white">playback,</span>{' '}
            multi-source streaming, and instant{' '}
            <span className="font-semibold text-white">AniList</span> sync.
          </p>
        </div>
      </section>

      {/* 5. CORE FEATURES SECTION — Exact 4-Column Dark Minimal Cards */}
      <section
        aria-label="Core Features"
        className="border-t border-zinc-950 bg-gradient-to-b from-black to-zinc-950/30 py-24 md:py-32"
      >
        <div className="mx-auto max-w-[1200px] space-y-16 px-6 sm:px-8">
          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-[3px] text-zinc-400">
              CORE FEATURES
            </p>
            <h2 className="text-3xl font-medium tracking-tight text-white md:text-5xl">
              Built for a{' '}
              <span className="font-serif-accent text-zinc-300">seamless</span>{' '}
              experience
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <article className="space-y-3 rounded-xl border border-zinc-900/60 bg-zinc-950/20 p-5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-white">Clean &amp; Fast</h3>
              <p className="text-xs leading-relaxed text-zinc-300">
                A dark, distraction-free interface built to get you straight
                into your favorite shows without bloat.
              </p>
            </article>

            <article className="space-y-3 rounded-xl border border-zinc-900/60 bg-zinc-950/20 p-5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
                <Play className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-white">
                Multi-Source Player
              </h3>
              <p className="text-xs leading-relaxed text-zinc-300">
                Switch between reliable video servers with toggleable subtitles,
                dubs, Lights Off mode, and HD streaming.
              </p>
            </article>

            <article className="space-y-3 rounded-xl border border-zinc-900/60 bg-zinc-950/20 p-5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-white">Manga Reader</h3>
              <p className="text-xs leading-relaxed text-zinc-300">
                Read manga and webtoon chapters smoothly with custom vertical
                scroll, single-page flip, and zoom modes.
              </p>
            </article>

            <article className="space-y-3 rounded-xl border border-zinc-900/60 bg-zinc-950/20 p-5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
                <Layers className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-white">Two-Way Sync</h3>
              <p className="text-xs leading-relaxed text-zinc-300">
                Synchronize your 5-status watchlist with Neon Postgres, AniList,
                and MyAnimeList to track every episode.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 6. SECONDARY CINEMA CTA SECTION */}
      <section className="relative flex min-h-[440px] items-center justify-center overflow-hidden border-t border-zinc-950 py-28 md:py-36">
        <img
          src={CATALOG_ITEMS[1].bannerUrl || CATALOG_ITEMS[1].posterUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 grayscale contrast-110"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black/65"
        />

        <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center space-y-7 px-8 text-center">
          <h2 className="text-3xl font-medium tracking-tight text-white md:text-5xl">
            Start Watching on{' '}
            <span className="font-serif-accent text-zinc-300">
              Anime Sub
            </span>
          </h2>
          <p className="max-w-md text-xs leading-relaxed text-zinc-300 md:text-sm">
            Track your watch progress, connect AniList, and stream{' '}
            {CATALOG_ITEMS.length} curated anime &amp; manga titles directly in
            your browser.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <Link
              to="/home"
              className="auth-transition inline-flex h-[48px] items-center justify-center gap-2 rounded-xl bg-white px-8 text-xs font-extrabold text-black shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:bg-zinc-100 sm:text-sm"
            >
              <span>Stream Anime</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/manga"
              className="auth-transition inline-flex h-[48px] items-center justify-center rounded-xl border border-white/10 bg-white/5 px-8 text-xs font-bold text-white hover:border-white/25 hover:bg-white/10 sm:text-sm"
            >
              Browse Manga
            </Link>
          </div>
        </div>
      </section>

      {/* 7. ABOUT SECTION */}
      <section className="border-t border-zinc-950 bg-zinc-950/20 py-20 md:py-24">
        <div className="mx-auto max-w-[800px] space-y-6 px-8 text-center">
          <h2 className="text-xl font-semibold tracking-tight text-white md:text-2xl">
            About Anime Sub
          </h2>
          <p className="text-xs leading-relaxed text-zinc-400">
            Anime Sub is a modern dark-cinema anime streaming and manga
            reading hub inspired by YumeZone, built with React 19, TypeScript,
            Express, and Neon Lakebase Postgres.
          </p>
          <p className="text-xs leading-relaxed text-zinc-400">
            Enjoy 1080p HD multi-server playback with JP SUB &amp; EN DUB
            switching, Lights Off theater mode, a vertical Webtoon &amp;
            single-page Manga Reader, weekly JST simulcast schedules, and
            spoiler-protected episode discussions.
          </p>
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer className="border-t border-zinc-950 bg-black px-8 py-12 md:px-24">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-4">
            <BrandWordmark />
            <span className="text-xs text-zinc-500">
              © 2026 Anime Sub. All rights reserved.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-400">
            <Link to="/home" className="hover:text-white">
              Home Hub
            </Link>
            <Link to="/browse" className="hover:text-white">
              Catalog
            </Link>
            <Link to="/manga" className="hover:text-white">
              Manga
            </Link>
            <Link to="/schedule" className="hover:text-white">
              Schedule
            </Link>
            <Link to="/party" className="hover:text-white">
              WatchTogether
            </Link>
            <Link to="/community" className="hover:text-white">
              Community
            </Link>
            <Link to="/settings" className="hover:text-white">
              Settings
            </Link>
            <Link to="/login" className="hover:text-white">
              Sign In
            </Link>
          </div>
        </div>
      </footer>

      {/* 9. BOTTOM-RIGHT PREFERENCES & STORAGE TOAST (Exact YumeZone Detail) */}
      {showStorageBanner ? (
        <aside
          aria-label="Preferences and Storage"
          className="fixed bottom-5 right-5 z-50 w-[340px] max-w-[calc(100vw-40px)] rounded-2xl border border-zinc-800/80 bg-zinc-950/95 p-4 shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/80 text-[#91b8b1]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-white">
                    Preferences &amp; Storage
                  </span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                    Privacy First
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleDismissStorageBanner}
                  aria-label="Dismiss storage notice"
                  className="cursor-pointer rounded p-0.5 text-zinc-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <p className="text-[11px] leading-relaxed text-zinc-400">
                We use local storage to save your watch progress, history, and
                player settings.
              </p>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleDismissStorageBanner}
                  className="auth-transition cursor-pointer rounded-xl bg-[#91b8b1] px-4 py-1.5 text-xs font-bold text-zinc-950 hover:opacity-90"
                >
                  Got it
                </button>
                <Link
                  to="/settings"
                  className="text-[11px] text-zinc-400 underline underline-offset-2 hover:text-white"
                >
                  Storage Settings
                </Link>
              </div>
            </div>
          </div>
        </aside>
      ) : null}
    </div>
  )
}
