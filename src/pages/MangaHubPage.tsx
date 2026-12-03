import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  Search,
  Star,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { YumeAppShell } from '../components/layout/YumeAppShell'
import { CATALOG_GENRES, CATALOG_ITEMS } from '../services/catalogData'
import {
  getMediaDisplayTitle,
  getMediaRoutePath,
  useCatalogStore,
} from '../store/catalogStore'

export function MangaHubPage() {
  const titleLanguage = useCatalogStore((s) => s.titleLanguage)
  const blurNsfw = useCatalogStore((s) => s.blurNsfw)
  const setBlurNsfw = useCatalogStore((s) => s.setBlurNsfw)
  const watchlistIds = useCatalogStore((s) => s.watchlistIds)
  const toggleWatchlist = useCatalogStore((s) => s.toggleWatchlist)

  const [carouselIdx, setCarouselIdx] = useState(0)
  const [selectedGenre, setSelectedGenre] = useState<string>('All Genres')
  const [query, setQuery] = useState('')

  const mangaItems = useMemo(
    () => CATALOG_ITEMS.filter((item) => item.kind === 'manga'),
    [],
  )

  const filteredManga = useMemo(() => {
    const q = query.trim().toLowerCase()
    return mangaItems.filter((item) => {
      if (selectedGenre !== 'All Genres' && !item.genres.includes(selectedGenre)) {
        return false
      }
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          item.nativeTitle.toLowerCase().includes(q) ||
          item.studio.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [mangaItems, query, selectedGenre])

  const activeSlide = mangaItems[carouselIdx] ?? mangaItems[0]

  return (
    <YumeAppShell pageTitle="Manga & Webtoon Hub">
      <div className="space-y-9">
        {/* Trending Manga Spotlight Carousel */}
        {activeSlide ? (
          <section
            aria-label="Trending Manga Carousel"
            className="relative overflow-hidden rounded-2xl border border-[#1B2938] bg-[#0A1017] p-6 sm:p-8"
          >
            <img
              src={activeSlide.bannerUrl || activeSlide.posterUrl}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#020509] via-[#020509]/85 to-[#020509]/40"
            />

            <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-2xl space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#67E8F9]/35 bg-[#0F1823] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#67E8F9]">
                  MANGA SPOTLIGHT · {activeSlide.format} · CH {activeSlide.subCount}
                </span>
                <h1 className="text-3xl font-extrabold tracking-tight text-[#EEF6FA] sm:text-4xl">
                  {getMediaDisplayTitle(activeSlide, titleLanguage)}
                </h1>
                <p className="text-sm leading-relaxed text-[#8FA3B3]">
                  {activeSlide.synopsis}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to={getMediaRoutePath(activeSlide)}
                    className="auth-transition cta-glow inline-flex h-11 items-center gap-2 rounded-xl bg-[#FFFFFF] px-5 text-xs font-extrabold text-[#02060B] hover:bg-[#EEF6FA]"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <span>Read Chapter {activeSlide.latestRelease.unitNumber}</span>
                  </Link>
                  <Link
                    to={`/title/${activeSlide.id}`}
                    className="auth-transition inline-flex h-11 items-center rounded-xl border border-[#1B2938] bg-[#0F1823] px-4 text-xs font-semibold text-[#EEF6FA] hover:border-[#38BDF8]"
                  >
                    Manga Info
                  </Link>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <img
                  src={activeSlide.posterUrl}
                  alt={activeSlide.title}
                  className="h-44 w-32 rounded-xl border border-[#67E8F9]/40 object-cover shadow-2xl"
                />
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    aria-label="Previous manga spotlight"
                    onClick={() =>
                      setCarouselIdx((i) =>
                        i === 0 ? mangaItems.length - 1 : i - 1,
                      )
                    }
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#1B2938] bg-[#0A1017] text-[#EEF6FA] hover:border-[#38BDF8]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next manga spotlight"
                    onClick={() =>
                      setCarouselIdx((i) =>
                        i === mangaItems.length - 1 ? 0 : i + 1,
                      )
                    }
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#1B2938] bg-[#0A1017] text-[#EEF6FA] hover:border-[#38BDF8]"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* Manga Library Toolbar */}
        <section className="space-y-4 rounded-2xl border border-[#1B2938] bg-[#0A1017] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-64">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8FA3B3]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search manga library"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search manga or manhwa..."
                  className="h-9 w-full rounded-full border border-[#162230] bg-[#020509] pl-8 pr-3 text-xs text-[#EEF6FA] placeholder-[#5C7285] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <button
                type="button"
                aria-pressed={blurNsfw}
                onClick={() => setBlurNsfw(!blurNsfw)}
                className={`auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold ${
                  blurNsfw
                    ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                    : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3]'
                }`}
              >
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>18+ Blur: {blurNsfw ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            <Link
              to="/browse?kind=manga"
              className="text-xs font-bold text-[#67E8F9] hover:underline"
            >
              Advanced Browse →
            </Link>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATALOG_GENRES.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={selectedGenre === g}
                onClick={() => setSelectedGenre(g)}
                className={`auth-transition h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold ${
                  selectedGenre === g
                    ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                    : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </section>

        {/* Manga Grid */}
        <section aria-label="Manga Catalog Grid" className="space-y-4">
          <h2 className="text-lg font-bold text-[#EEF6FA]">
            Most Followed &amp;{' '}
            <span className="font-serif-accent text-[#67E8F9]">Latest Chapters</span>
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredManga.map((item) => {
              const saved = watchlistIds.includes(item.id)
              return (
                <article
                  key={item.id}
                  className="auth-transition group flex flex-col justify-between overflow-hidden rounded-xl border border-[#1B2938] bg-[#0A1017] hover:border-[#38BDF8]/50"
                >
                  <div className="relative h-56 overflow-hidden border-b border-[#1B2938]">
                    <img
                      src={item.posterUrl}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#020509] via-[#020509]/30 to-transparent"
                    />
                    <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
                      <span className="rounded-full bg-[#020509]/85 px-2.5 py-0.5 text-[10px] font-bold text-[#67E8F9]">
                        {item.format} · CH {item.subCount}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#020509]/85 px-2 py-0.5 text-xs font-bold text-[#EEF6FA]">
                        <Star className="h-3 w-3 fill-[#67E8F9] text-[#67E8F9]" aria-hidden="true" />
                        {item.rating}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <Link to={`/title/${item.id}`}>
                        <h3 className="line-clamp-1 text-sm font-bold text-[#EEF6FA] group-hover:text-[#67E8F9]">
                          {getMediaDisplayTitle(item, titleLanguage)}
                        </h3>
                      </Link>
                      <p className="mt-1 text-xs text-[#8FA3B3]">
                        {item.latestRelease.unitLabel}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#1B2938]/70 pt-3">
                      <button
                        type="button"
                        onClick={() => toggleWatchlist(item.id)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#8FA3B3] hover:text-[#67E8F9]"
                      >
                        <Bookmark className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
                        <span>{saved ? 'Saved' : '+ List'}</span>
                      </button>

                      <Link
                        to={getMediaRoutePath(item)}
                        className="text-xs font-bold text-[#67E8F9] hover:underline"
                      >
                        Read Now →
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      </div>
    </YumeAppShell>
  )
}
