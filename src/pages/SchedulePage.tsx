import { Calendar, Clock, LayoutGrid, List, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { YumeAppShell } from '../components/layout/YumeAppShell'
import { CATALOG_ITEMS, WEEKDAYS } from '../services/catalogData'
import {
  getMediaDisplayTitle,
  getMediaRoutePath,
  useCatalogStore,
} from '../store/catalogStore'
import type { WeekdayShort } from '../types/catalog'

type ScheduleFilter = 'ALL' | 'MY_LIST' | 'TV' | 'MOVIE' | 'MANGA'

export function SchedulePage() {
  const titleLanguage = useCatalogStore((s) => s.titleLanguage)
  const watchlistIds = useCatalogStore((s) => s.watchlistIds)

  const [selectedDay, setSelectedDay] = useState<WeekdayShort>('Sat')
  const [formatFilter, setFormatFilter] = useState<ScheduleFilter>('ALL')
  const [viewMode, setViewMode] = useState<'timeline' | 'grid'>('timeline')
  const [searchQuery, setSearchQuery] = useState('')

  const dayItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return CATALOG_ITEMS.filter((item) => {
      if (item.airingDay !== selectedDay) return false
      if (formatFilter === 'MY_LIST' && !watchlistIds.includes(item.id)) return false
      if (formatFilter === 'TV' && item.format !== 'TV' && item.format !== 'ONA') {
        return false
      }
      if (formatFilter === 'MOVIE' && item.format !== 'MOVIE') return false
      if (formatFilter === 'MANGA' && item.kind !== 'manga') return false
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          item.nativeTitle.toLowerCase().includes(q) ||
          item.studio.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [formatFilter, searchQuery, selectedDay, watchlistIds])

  return (
    <YumeAppShell pageTitle="Airing Schedule">
      <div className="space-y-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#67E8F9]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              SYNCED WITH ANILIST · JST BROADCASTS
            </span>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#EEF6FA]">
              Simulcast <span className="font-serif-accent text-[#67E8F9]">Schedule</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-56">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8FA3B3]"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search schedule"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter schedule..."
                className="h-9 w-full rounded-full border border-[#162230] bg-[#0A1017] pl-8 pr-3 text-xs text-[#EEF6FA] placeholder-[#5C7285] focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div className="flex items-center rounded-full border border-[#1B2938] bg-[#0A1017] p-0.5">
              <button
                type="button"
                aria-pressed={viewMode === 'timeline'}
                onClick={() => setViewMode('timeline')}
                className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-semibold ${
                  viewMode === 'timeline'
                    ? 'bg-[#0F1823] text-[#67E8F9]'
                    : 'text-[#8FA3B3]'
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Timeline</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-semibold ${
                  viewMode === 'grid'
                    ? 'bg-[#0F1823] text-[#67E8F9]'
                    : 'text-[#8FA3B3]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Grid</span>
              </button>
            </div>
          </div>
        </div>

        {/* Day Tabs + Format Filter Bar */}
        <section className="space-y-4 rounded-2xl border border-[#1B2938] bg-[#0A1017] p-5">
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((day) => (
              <button
                key={day}
                type="button"
                aria-pressed={selectedDay === day}
                onClick={() => setSelectedDay(day)}
                className={`auth-transition h-9 cursor-pointer rounded-full border px-4 text-xs font-bold ${
                  selectedDay === day
                    ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                    : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3] hover:text-[#EEF6FA]'
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-[#1B2938]/70 pt-3">
            {(
              [
                { id: 'ALL', label: 'All Releases' },
                { id: 'MY_LIST', label: 'My List' },
                { id: 'TV', label: 'TV / ONA' },
                { id: 'MOVIE', label: 'Movies' },
                { id: 'MANGA', label: 'Manga' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={formatFilter === f.id}
                onClick={() => setFormatFilter(f.id)}
                className={`auth-transition h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold ${
                  formatFilter === f.id
                    ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                    : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </section>

        {/* Schedule List (Timeline vs Grid) */}
        {dayItems.length === 0 ? (
          <div className="rounded-2xl border border-[#1B2938] bg-[#0A1017] p-10 text-center">
            <p className="text-sm font-bold text-[#EEF6FA]">
              No scheduled simulcasts for {selectedDay} under this filter.
            </p>
          </div>
        ) : (
          <section
            aria-label="Scheduled Broadcasts"
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
                : 'space-y-3'
            }
          >
            {dayItems.map((item) => (
              <article
                key={item.id}
                className="auth-transition flex items-center justify-between gap-4 rounded-xl border border-[#1B2938] bg-[#0A1017] p-4 hover:border-[#38BDF8]/50 hover:bg-[#0F1823]"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="flex shrink-0 flex-col items-center rounded-xl border border-[#67E8F9]/30 bg-[#0F1823] px-3 py-2 text-center">
                    <Clock className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
                    <span className="mt-0.5 text-[11px] font-extrabold text-[#EEF6FA]">
                      {item.airingTimeJst}
                    </span>
                  </div>

                  <img
                    src={item.posterUrl}
                    alt={item.title}
                    className="h-16 w-12 shrink-0 rounded-lg border border-[#1B2938] object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <Link to={`/title/${item.id}`}>
                      <h2 className="truncate text-sm font-bold text-[#EEF6FA] hover:text-[#67E8F9]">
                        {getMediaDisplayTitle(item, titleLanguage)}
                      </h2>
                    </Link>
                    <p className="truncate text-xs text-[#8FA3B3]">
                      {item.latestRelease.unitLabel} · {item.studio}
                    </p>
                  </div>
                </div>

                <Link
                  to={getMediaRoutePath(item)}
                  className="auth-transition inline-flex h-9 shrink-0 items-center rounded-lg border border-[#38BDF8]/40 bg-[#0F1823] px-3.5 text-xs font-bold text-[#67E8F9] hover:border-[#38BDF8]"
                >
                  {item.kind === 'manga' ? 'Read' : 'Watch'} →
                </Link>
              </article>
            ))}
          </section>
        )}
      </div>
    </YumeAppShell>
  )
}
