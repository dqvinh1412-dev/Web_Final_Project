import * as AvatarPrimitive from '@radix-ui/react-avatar'
import {
  CheckCircle2,
  RefreshCw,
  Settings,
  Star,
  Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { YumeAppShell } from '../components/layout/YumeAppShell'
import { CATALOG_ITEMS, WATCHLIST_STATUS_LABELS } from '../services/catalogData'
import { useAuthStore } from '../store/authStore'
import {
  getMediaDisplayTitle,
  getMediaRoutePath,
  useCatalogStore,
} from '../store/catalogStore'
import type { WatchlistTrackingStatus } from '../types/catalog'

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'WN'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function UserProfilePage() {
  const user = useAuthStore((s) => s.user)
  const watchlistIds = useCatalogStore((s) => s.watchlistIds)
  const watchlistStatusById = useCatalogStore((s) => s.watchlistStatusById)
  const setWatchlistStatus = useCatalogStore((s) => s.setWatchlistStatus)
  const toggleWatchlist = useCatalogStore((s) => s.toggleWatchlist)
  const continueWatching = useCatalogStore((s) => s.continueWatching)
  const anilistSyncedAt = useCatalogStore((s) => s.anilistSyncedAt)
  const malSyncedAt = useCatalogStore((s) => s.malSyncedAt)
  const titleLanguage = useCatalogStore((s) => s.titleLanguage)
  const syncExternalTracker = useCatalogStore((s) => s.syncExternalTracker)

  const [activeStatusTab, setActiveStatusTab] = useState<'ALL' | WatchlistTrackingStatus>('ALL')
  const [syncMessage, setSyncMessage] = useState<string | null>(null)

  const displayName = user?.fullName || 'Anime Explorer'

  const savedItems = useMemo(() => {
    return CATALOG_ITEMS.filter((item) => watchlistIds.includes(item.id))
  }, [watchlistIds])

  const filteredItems = useMemo(() => {
    if (activeStatusTab === 'ALL') return savedItems
    return savedItems.filter(
      (item) =>
        (watchlistStatusById[item.id] ?? 'plan_to_watch') === activeStatusTab,
    )
  }, [activeStatusTab, savedItems, watchlistStatusById])

  const completedCount = useMemo(
    () =>
      savedItems.filter((item) => watchlistStatusById[item.id] === 'completed')
        .length,
    [savedItems, watchlistStatusById],
  )

  const handleTrackerSync = (tracker: 'anilist' | 'mal') => {
    syncExternalTracker(tracker)
    setSyncMessage(
      tracker === 'anilist'
        ? 'Synced with AniList · All watchlist statuses up to date.'
        : 'Synced with MyAnimeList · Library export & import verified.',
    )
  }

  return (
    <YumeAppShell pageTitle="Watchlist & Profile">
      <div className="space-y-8">
        {/* User Profile Header & AniList / MyAnimeList Tracker Sync */}
        <section className="rounded-2xl border border-[#1B2938] bg-[#0A1017] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-center gap-4">
              <AvatarPrimitive.Root className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#67E8F9] bg-[#0F1823] text-lg font-extrabold text-[#67E8F9]">
                <AvatarPrimitive.Fallback>
                  {getInitials(displayName)}
                </AvatarPrimitive.Fallback>
              </AvatarPrimitive.Root>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#67E8F9]">
                  PERSONAL PROFILE &amp; TRACKER HUB
                </span>
                <h1 className="text-2xl font-extrabold text-[#EEF6FA] sm:text-3xl">
                  {displayName}’s{' '}
                  <span className="font-serif-accent text-[#67E8F9]">Library</span>
                </h1>
                <p className="text-xs text-[#8FA3B3]">
                  {user?.email || 'active-session@wibu.dev'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleTrackerSync('anilist')}
                className="auth-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#38BDF8]/50 bg-[#0F1823] px-4 text-xs font-bold text-[#67E8F9] hover:bg-[#162230]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sync AniList</span>
              </button>

              <button
                type="button"
                onClick={() => handleTrackerSync('mal')}
                className="auth-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#1B2938] bg-[#0F1823] px-4 text-xs font-bold text-[#EEF6FA] hover:border-[#38BDF8] hover:text-[#67E8F9]"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
                <span>Sync MyAnimeList</span>
              </button>

              <Link
                to="/settings"
                className="auth-transition inline-flex h-10 items-center gap-2 rounded-xl border border-[#1B2938] bg-[#020509] px-4 text-xs font-bold text-[#8FA3B3] hover:border-[#38BDF8] hover:text-[#67E8F9]"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Account Settings</span>
              </Link>
            </div>
          </div>

          {syncMessage ? (
            <div
              role="status"
              className="mt-5 flex items-center gap-2 rounded-xl border border-[#38BDF8]/50 bg-[#67E8F9]/10 px-4 py-3 text-xs font-semibold text-[#67E8F9]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{syncMessage}</span>
            </div>
          ) : null}

          {/* 4 Telemetry Stat Cards */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-[#1B2938] bg-[#0F1823] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8FA3B3]">
                In-Progress History
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#67E8F9]">
                {continueWatching.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#1B2938] bg-[#0F1823] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8FA3B3]">
                Saved in Watchlist
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#EEF6FA]">
                {savedItems.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#1B2938] bg-[#0F1823] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8FA3B3]">
                Completed Titles
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#67E8F9]">
                {completedCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#1B2938] bg-[#0F1823] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8FA3B3]">
                Tracker Status
              </p>
              <p className="mt-1 truncate text-xs font-bold text-[#EEF6FA]">
                {anilistSyncedAt || malSyncedAt ? 'AniList / MAL Synced' : 'Local Sync Ready'}
              </p>
            </div>
          </div>
        </section>

        {/* CAP-7: Multi-Status Watchlist Filter Tabs & Cards */}
        <section aria-label="Multi-Status Watchlist" className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'ALL', label: 'All Saved' },
                { id: 'watching', label: 'Watching' },
                { id: 'plan_to_watch', label: 'Plan to Watch' },
                { id: 'completed', label: 'Completed' },
                { id: 'on_hold', label: 'On Hold' },
                { id: 'dropped', label: 'Dropped' },
              ] as const
            ).map((tab) => {
              const active = activeStatusTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveStatusTab(tab.id)}
                  className={`auth-transition h-9 cursor-pointer rounded-full border px-4 text-xs font-semibold ${
                    active
                      ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                      : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3] hover:text-[#EEF6FA]'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-[#1B2938] bg-[#0A1017] p-8 text-center">
              <p className="text-sm font-semibold text-[#EEF6FA]">
                No titles in this watchlist status category yet.
              </p>
              <Link
                to="/"
                className="auth-transition mt-4 inline-flex h-10 items-center justify-center rounded-xl border border-[#38BDF8] bg-[#0F1823] px-4 text-xs font-bold text-[#67E8F9]"
              >
                Explore Home Catalog
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => {
                const status = watchlistStatusById[item.id] ?? 'plan_to_watch'

                return (
                  <article
                    key={item.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#1B2938] bg-[#0A1017]"
                  >
                    <div
                      className={`relative flex h-44 flex-col justify-between overflow-hidden border-b border-[#1B2938] bg-gradient-to-br ${item.accentGradient} p-4`}
                    >
                      <img
                        src={item.posterUrl}
                        alt={item.title}
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020509] via-[#020509]/40 to-[#020509]/65"
                      />
                      <div className="relative z-10 flex items-center justify-between">
                        <span className="rounded-full border border-[#67E8F9]/30 bg-[#020509]/85 px-2.5 py-0.5 text-[10px] font-bold text-[#67E8F9] backdrop-blur-sm">
                          {item.format} · {item.releaseYear}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#020509]/85 px-2 py-0.5 text-xs font-bold text-[#EEF6FA] backdrop-blur-sm">
                          <Star
                            className="h-3 w-3 fill-[#67E8F9] text-[#67E8F9]"
                            aria-hidden="true"
                          />
                          {item.rating}
                        </span>
                      </div>

                      <div className="relative z-10">
                        <h3 className="line-clamp-1 text-base font-bold text-[#EEF6FA]">
                          {getMediaDisplayTitle(item, titleLanguage)}
                        </h3>
                        <p className="line-clamp-1 text-xs text-[#8FA3B3]">
                          {item.studio} · {item.genres.join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3 p-4">
                      <div>
                        <label
                          htmlFor={`status-${item.id}`}
                          className="mb-1 block text-[11px] font-semibold text-[#8FA3B3]"
                        >
                          Tracking Status
                        </label>
                        <select
                          id={`status-${item.id}`}
                          aria-label={`Watchlist status for ${item.title}`}
                          value={status}
                          onChange={(e) =>
                            setWatchlistStatus(
                              item.id,
                              e.target.value as WatchlistTrackingStatus,
                            )
                          }
                          className="h-9 w-full rounded-lg border border-[#1B2938] bg-[#0F1823] px-3 text-xs font-semibold text-[#67E8F9] focus:border-[#38BDF8] focus:outline-none"
                        >
                          {(
                            Object.entries(WATCHLIST_STATUS_LABELS) as [
                              WatchlistTrackingStatus,
                              string,
                            ][]
                          ).map(([key, label]) => (
                            <option key={key} value={key}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <Link
                          to={getMediaRoutePath(item)}
                          className="auth-transition inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-[#38BDF8]/40 bg-[#0F1823] text-xs font-bold text-[#67E8F9] hover:border-[#38BDF8]"
                        >
                          {item.kind === 'manga' ? 'Open Reader Room' : 'Open Watch Room'}
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleWatchlist(item.id)}
                          aria-label={`Remove ${item.title} from watchlist`}
                          className="auth-transition inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#1B2938] bg-[#020509] text-[#8FA3B3] hover:border-[#F43F5E] hover:text-[#F43F5E]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </YumeAppShell>
  )
}
