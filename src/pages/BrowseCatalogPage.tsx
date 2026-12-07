import {
  ArrowUpDown,
  Bookmark,
  BookOpen,
  Filter,
  Play,
  Search,
  Star,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { YumeAppShell } from '../components/layout/YumeAppShell'
import { CATALOG_GENRES, CATALOG_ITEMS } from '../services/catalogData'
import { PlaybackBadge } from '../components/media/PlaybackBadge'
import { resolvePlayback } from '../services/playback'
import { loadCatalog } from '../services/catalogApi'
import {
  getMediaDisplayTitle,
  getMediaRoutePath,
  useCatalogStore,
} from '../store/catalogStore'
import type { MediaFormat, MediaKind, MediaStatus } from '../types/catalog'

type SortOption = 'trending' | 'rating' | 'year' | 'title'

export function BrowseCatalogPage() {
  const [searchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') ?? ''
  const initialKindParam = searchParams.get('kind')
  const initialKind: 'ALL' | MediaKind =
    initialKindParam === 'anime' || initialKindParam === 'manga'
      ? initialKindParam
      : 'ALL'
  const initialGenreParam = searchParams.get('genre')
  const initialGenre =
    initialGenreParam &&
    (CATALOG_GENRES as readonly string[]).includes(initialGenreParam)
      ? initialGenreParam
      : 'All Genres'

  const watchlistIds = useCatalogStore((s) => s.watchlistIds)
  const titleLanguage = useCatalogStore((s) => s.titleLanguage)
  const toggleWatchlist = useCatalogStore((s) => s.toggleWatchlist)

  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [selectedKind, setSelectedKind] = useState<'ALL' | MediaKind>(initialKind)
  const [selectedFormat, setSelectedFormat] = useState<'ALL' | MediaFormat>('ALL')
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | MediaStatus>('ALL')
  const [selectedGenre, setSelectedGenre] = useState<string>(initialGenre)
  const [availability, setAvailability] = useState<'all' | 'full' | 'trailer'>('all')
  const [sortBy, setSortBy] = useState<SortOption>('trending')
  const [catalog, setCatalog] = useState(CATALOG_ITEMS)

  useEffect(() => {
    const controller = new AbortController()
    void loadCatalog(AbortSignal.any([controller.signal, AbortSignal.timeout(2500)])).then(items => {
      if (!controller.signal.aborted) setCatalog(items)
    })
    return () => controller.abort()
  }, [])

  const filteredAndSortedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    const filtered = catalog.filter((item) => {
      if (availability === 'full' && ![item.latestRelease.unitNumber, ...item.episodes.map(ep => ep.number)].some(unit => resolvePlayback(item, unit).mode === 'full')) return false
      if (availability === 'trailer' && resolvePlayback(item, item.latestRelease.unitNumber).mode !== 'trailer') return false
      if (selectedKind !== 'ALL' && item.kind !== selectedKind) return false
      if (selectedFormat !== 'ALL' && item.format !== selectedFormat) return false
      if (selectedStatus !== 'ALL' && item.status !== selectedStatus) return false
      if (selectedGenre !== 'All Genres' && !item.genres.includes(selectedGenre)) {
        return false
      }
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          item.nativeTitle.toLowerCase().includes(q) ||
          item.studio.toLowerCase().includes(q) ||
          item.genres.some((g) => g.toLowerCase().includes(q))
        )
      }
      return true
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'rating') return Number(b.rating) - Number(a.rating)
      if (sortBy === 'year') return b.releaseYear - a.releaseYear
      if (sortBy === 'title') return a.title.localeCompare(b.title)
      return a.trendingRank - b.trendingRank
    })
  }, [
    catalog,
    availability,
    searchQuery,
    selectedFormat,
    selectedGenre,
    selectedKind,
    selectedStatus,
    sortBy,
  ])

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedKind('ALL')
    setSelectedFormat('ALL')
    setSelectedStatus('ALL')
    setSelectedGenre('All Genres')
    setSortBy('trending')
    setAvailability('all')
  }

  return (
    <YumeAppShell pageTitle="Browse Catalog">
      <div className="space-y-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#67E8F9]">
              COMPLETE ANIME &amp; MANGA DIRECTORY
            </span>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#EEF6FA]">
              Browse <span className="font-serif-accent text-[#67E8F9]">Catalog</span>
            </h1>
            <p className="mt-1 text-xs text-[#8FA3B3]">
              Showing {filteredAndSortedItems.length} of {catalog.length} curated titles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select aria-label="Playback availability" value={availability}
              onChange={e => setAvailability(e.target.value as typeof availability)}
              className="h-10 rounded-full border border-[#1B2938] bg-[#0A1017] px-3 text-sm text-[#EEF6FA]">
              <option value="all">All sources</option>
              <option value="full">Full playback</option>
              <option value="trailer">Official trailers</option>
            </select>
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8FA3B3]"
                aria-hidden="true"
              />
              <input
                type="search"
                role="searchbox"
                aria-label="Filter catalog by keyword"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, studio, genre..."
                className="h-10 w-full rounded-full border border-[#162230] bg-[#0A1017] pl-9 pr-8 text-xs text-[#EEF6FA] placeholder-[#5C7285] focus:border-[#38BDF8] focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear directory search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#8FA3B3] hover:text-[#EEF6FA]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-[#1B2938] bg-[#0A1017] px-3 py-1">
              <ArrowUpDown className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
              <label htmlFor="browse-sort" className="sr-only">
                Sort catalog by
              </label>
              <select
                id="browse-sort"
                aria-label="Sort catalog by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-8 bg-transparent text-xs font-semibold text-[#EEF6FA] focus:outline-none"
              >
                <option value="trending" className="bg-[#0A1017]">
                  Sort: Trending Rank
                </option>
                <option value="rating" className="bg-[#0A1017]">
                  Sort: Highest Rated
                </option>
                <option value="year" className="bg-[#0A1017]">
                  Sort: Newest First
                </option>
                <option value="title" className="bg-[#0A1017]">
                  Sort: Title A–Z
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Multi-Criteria Filter Deck */}
        <section
          aria-label="Catalog Filters"
          className="space-y-4 rounded-2xl border border-[#1B2938] bg-[#0A1017] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#67E8F9]">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Filter Criteria</span>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="cursor-pointer text-xs font-semibold text-[#8FA3B3] hover:text-[#67E8F9]"
            >
              Reset Filters
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Media Type */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#8FA3B3]">Media Type</span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'ALL', label: 'All' },
                    { id: 'anime', label: 'Anime' },
                    { id: 'manga', label: 'Manga' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={selectedKind === t.id}
                    onClick={() => setSelectedKind(t.id)}
                    className={`auth-transition h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold ${
                      selectedKind === t.id
                        ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                        : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Format */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#8FA3B3]">Format</span>
              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 'TV', 'MOVIE', 'ONA', 'MANGA', 'MANHWA'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={selectedFormat === f}
                    onClick={() => setSelectedFormat(f)}
                    className={`auth-transition h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold ${
                      selectedFormat === f
                        ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                        : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3]'
                    }`}
                  >
                    {f === 'ALL' ? 'All' : f}
                  </button>
                ))}
              </div>
            </div>

            {/* Status */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#8FA3B3]">Status</span>
              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 'AIRING', 'COMPLETED', 'RELEASING'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={selectedStatus === st}
                    onClick={() => setSelectedStatus(st)}
                    className={`auth-transition h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold ${
                      selectedStatus === st
                        ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                        : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3]'
                    }`}
                  >
                    {st === 'ALL' ? 'All' : st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Genres */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#1B2938]/70 pt-3">
            {CATALOG_GENRES.map((genre) => (
              <button
                key={genre}
                type="button"
                aria-pressed={selectedGenre === genre}
                onClick={() => setSelectedGenre(genre)}
                className={`auth-transition h-8 cursor-pointer rounded-full border px-3.5 text-xs font-semibold ${
                  selectedGenre === genre
                    ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                    : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3] hover:text-[#EEF6FA]'
                }`}
              >
                {genre}
              </button>
            ))}
          </div>
        </section>

        {/* Results Grid */}
        {filteredAndSortedItems.length === 0 ? (
          <div className="rounded-2xl border border-[#1B2938] bg-[#0A1017] p-10 text-center">
            <p className="text-sm font-bold text-[#EEF6FA]">
              No titles match your current directory filters.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex h-10 cursor-pointer items-center rounded-xl border border-[#38BDF8] bg-[#0F1823] px-4 text-xs font-bold text-[#67E8F9]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <section
            aria-label="Browse Results"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
          >
            {filteredAndSortedItems.map((item) => {
              const saved = watchlistIds.includes(item.id)
              return (
                <article
                  key={item.id}
                  className="auth-transition group flex flex-col justify-between overflow-hidden rounded-xl border border-[#1B2938] bg-[#0A1017] hover:border-[#38BDF8]/50 hover:bg-[#0F1823]"
                >
                  <div
                    className={`relative flex h-56 flex-col justify-between overflow-hidden border-b border-[#1B2938] bg-gradient-to-br ${item.accentGradient} p-3.5`}
                  >
                    <img
                      src={item.posterUrl}
                      alt={item.title}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020509] via-[#020509]/35 to-[#020509]/65"
                    />
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="rounded-full bg-[#020509]/85 px-2.5 py-0.5 text-[10px] font-bold text-[#67E8F9] backdrop-blur-sm">
                        #{String(item.trendingRank).padStart(2, '0')} · {item.format}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#020509]/85 px-2 py-0.5 text-xs font-bold text-[#EEF6FA]">
                        <Star
                          className="h-3 w-3 fill-[#67E8F9] text-[#67E8F9]"
                          aria-hidden="true"
                        />
                        {item.rating}
                      </span>
                    </div>

                    <div className="relative z-10 flex items-center justify-between">
                      <span className="rounded bg-[#020509]/90 px-2 py-0.5 text-[10px] font-bold text-[#67E8F9]">
                        {item.kind === 'manga'
                          ? `CH ${item.subCount}`
                          : `SUB ${item.subCount}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleWatchlist(item.id)}
                        aria-label={
                          saved
                            ? `Remove ${item.title} from watchlist`
                            : `Add ${item.title} to watchlist`
                        }
                        className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold backdrop-blur-sm ${
                          saved
                            ? 'border-[#38BDF8] bg-[#67E8F9]/25 text-[#67E8F9]'
                            : 'border-[#1B2938] bg-[#020509]/85 text-[#EEF6FA]'
                        }`}
                      >
                        <Bookmark className="h-3 w-3" aria-hidden="true" />
                        <span>{saved ? 'Saved' : '+ List'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <Link to={`/title/${item.id}`}>
                        <h2 className="line-clamp-1 text-sm font-bold text-[#EEF6FA] group-hover:text-[#67E8F9]">
                          {getMediaDisplayTitle(item, titleLanguage)}
                        </h2>
                      </Link>
                      <PlaybackBadge item={item} />
                      <p className="mt-1 line-clamp-2 text-xs text-[#8FA3B3]">
                        {item.synopsis}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#1B2938]/70 pt-3 text-xs">
                      <Link
                        to={`/title/${item.id}`}
                        className="font-semibold text-[#8FA3B3] hover:text-[#EEF6FA]"
                      >
                        Overview
                      </Link>
                      <Link
                        to={getMediaRoutePath(item)}
                        className="inline-flex items-center gap-1 font-bold text-[#67E8F9] hover:underline"
                      >
                        {item.kind === 'manga' ? (
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{item.kind === 'manga' ? 'Read' : resolvePlayback(item, item.latestRelease.unitNumber).mode === 'trailer' ? 'Watch trailer' : 'Open player'}</span>
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </section>
        )}
      </div>
    </YumeAppShell>
  )
}
