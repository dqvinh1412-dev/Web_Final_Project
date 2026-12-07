import {
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  Play,
  Star,
  Users,
} from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { YumeAppShell } from '../components/layout/YumeAppShell'
import { CommentsAndRelatedSection } from '../components/media/CommentsAndRelatedSection'
import { PlaybackBadge } from '../components/media/PlaybackBadge'
import { resolvePlayback } from '../services/playback'
import { EpisodeMetadataInfo, EpisodeMetadataStatus } from '../components/media/EpisodeMetadataInfo'
import { useEpisodeMetadata } from '../services/useEpisodeMetadata'
import { WATCHLIST_STATUS_LABELS } from '../services/catalogData'
import {
  getMediaDisplayTitle,
  getMediaItemById,
  getMediaRoutePath,
  useCatalogStore,
} from '../store/catalogStore'
import type { WatchlistTrackingStatus } from '../types/catalog'

export function TitleDetailPage() {
  const { id } = useParams<{ id: string }>()
  const item = getMediaItemById(id ?? '')
  const metadata = useEpisodeMetadata(item)

  const watchlistIds = useCatalogStore((s) => s.watchlistIds)
  const watchlistStatusById = useCatalogStore((s) => s.watchlistStatusById)
  const titleLanguage = useCatalogStore((s) => s.titleLanguage)
  const toggleWatchlist = useCatalogStore((s) => s.toggleWatchlist)
  const setWatchlistStatus = useCatalogStore((s) => s.setWatchlistStatus)

  if (!item) {
    return <Navigate to="/browse" replace />
  }

  const isSaved = watchlistIds.includes(item.id)
  const fullUnit = item.episodes.find(ep => resolvePlayback(item, ep.number).mode === 'full')?.number
  const currentStatus = watchlistStatusById[item.id] ?? ''

  return (
    <YumeAppShell pageTitle={item.format}>
      <div className="space-y-8">
        {/* Full-Bleed Cinema Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-[#1B2938]">
        <img
          src={item.bannerUrl || item.posterUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020509] via-[#020509]/80 to-[#020509]/40"
        />

        <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-end">
          <img
            src={item.posterUrl}
            alt={item.title}
            className="h-64 w-44 shrink-0 rounded-2xl border border-[#67E8F9]/40 object-cover shadow-2xl"
          />

          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#67E8F9]/35 bg-[#0F1823]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#67E8F9]">
                RANK #{String(item.trendingRank).padStart(2, '0')} · {item.format} ·{' '}
                {item.status}
              </span>
              <span className="rounded-full border border-[#1B2938] bg-[#0A1017]/90 px-2.5 py-0.5 text-xs font-bold text-[#EEF6FA]">
                {item.qualityBadge}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#1B2938] bg-[#0A1017]/90 px-2.5 py-0.5 text-xs font-bold text-[#EEF6FA]">
                <Star
                  className="h-3.5 w-3.5 fill-[#67E8F9] text-[#67E8F9]"
                  aria-hidden="true"
                />
                {item.rating}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#1B2938] bg-[#0A1017]/90 px-2.5 py-0.5 text-xs font-semibold text-[#8FA3B3]">
                <Calendar className="h-3 w-3 text-[#67E8F9]" aria-hidden="true" />
                {item.airingDay} · {item.airingTimeJst}
              </span>
            </div>

            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#EEF6FA] sm:text-4xl">
                {getMediaDisplayTitle(item, titleLanguage)}
              </h1>
              <p className="mt-1 font-serif-accent text-lg text-[#67E8F9]">
                {item.nativeTitle} · {item.studio} ({item.season} {item.releaseYear})
              </p>
            </div>

            <p className="max-w-3xl text-sm leading-relaxed text-[#8FA3B3]">
              {item.synopsis}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {item.genres.map((genre) => (
                <Link
                  key={genre}
                  to={`/browse?genre=${encodeURIComponent(genre)}`}
                  className="auth-transition rounded-full border border-[#1B2938] bg-[#0F1823]/90 px-3 py-1 text-xs font-semibold text-[#EEF6FA] hover:border-[#38BDF8] hover:text-[#67E8F9]"
                >
                  {genre}
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={getMediaRoutePath(item, fullUnit ?? metadata.episodes[0]?.number)}
                className="auth-transition cta-glow inline-flex h-11 items-center gap-2 rounded-xl bg-[#FFFFFF] px-6 text-sm font-extrabold text-[#02060B] hover:bg-[#EEF6FA]"
              >
                {item.kind === 'manga' ? (
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                )}
                <span>
                  {item.kind === 'manga'
                    ? `Read Chapter ${item.episodes[0]?.number ?? 1}`
                    : item.id === 'morevna-demo' ? 'Open Collection' : fullUnit
                      ? `Watch Full Episode ${fullUnit}`
                      : item.videoSource.playbackMode === 'trailer' ? 'Watch Trailer' : 'Open Watch Room'}
                </span>
              </Link>

              <button
                type="button"
                onClick={() => toggleWatchlist(item.id)}
                className={`auth-transition inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border px-4 text-xs font-bold ${
                  isSaved
                    ? 'border-[#38BDF8] bg-[#67E8F9]/15 text-[#67E8F9]'
                    : 'border-[#1B2938] bg-[#0F1823] text-[#EEF6FA]'
                }`}
              >
                {isSaved ? (
                  <>
                    <Check className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
                    <span>In Watchlist</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
                    <span>+ Watchlist</span>
                  </>
                )}
              </button>

              {item.kind === 'anime' ? (
                <Link
                  to={`/party?anime=${item.id}&ep=${item.episodes[0]?.number ?? 1}`}
                  className="auth-transition inline-flex h-11 items-center gap-2 rounded-xl border border-[#38BDF8]/50 bg-[#0F1823] px-4 text-xs font-bold text-[#67E8F9] hover:border-[#38BDF8]"
                >
                  <Users className="h-4 w-4" aria-hidden="true" />
                  <span>Watch Together</span>
                </Link>
              ) : null}

              <select
                aria-label={`Watchlist status for ${item.title}`}
                value={currentStatus}
                onChange={(e) => {
                  if (e.target.value) {
                    setWatchlistStatus(
                      item.id,
                      e.target.value as WatchlistTrackingStatus,
                    )
                  }
                }}
                className="h-11 rounded-xl border border-[#1B2938] bg-[#0F1823] px-3.5 text-xs font-semibold text-[#67E8F9] focus:border-[#38BDF8] focus:outline-none"
              >
                <option value="">Set Tracking Status...</option>
                {(
                  Object.entries(WATCHLIST_STATUS_LABELS) as [
                    WatchlistTrackingStatus,
                    string,
                  ][]
                ).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

        <div className="space-y-10">
          {/* Episodes / Chapters Grid */}
        <section aria-label="Episodes and Chapters" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-[#EEF6FA]">
              {item.kind === 'manga' ? 'Chapters' : item.format === 'MOVIE' ? 'Movie' : 'Episodes'}{' '}
              <span className="font-serif-accent text-[#67E8F9]">List</span>
            </h2>
            <span className="text-xs text-[#8FA3B3]">
              <PlaybackBadge item={item} />
            </span>
          </div>

          <EpisodeMetadataStatus {...metadata} />
          {item.format === 'MOVIE' && <EpisodeMetadataInfo details={metadata.movie} />}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {metadata.episodes.map((ep) => (
              <Link
                key={ep.number}
                to={getMediaRoutePath(item, ep.number)}
                className="auth-transition flex items-center justify-between rounded-xl border border-[#1B2938] bg-[#0A1017] p-4 hover:border-[#38BDF8] hover:bg-[#0F1823]"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#67E8F9]">
                    {item.kind === 'manga'
                      ? `Chapter ${ep.number}`
                      : item.id === 'morevna-demo' ? (ep.number > 3 ? 'Independent work' : 'Morevna series') : `Episode ${ep.number}`}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold text-[#EEF6FA]">
                    {ep.title}
                  </p>
                  <PlaybackBadge item={item} unit={ep.number} />
                  <EpisodeMetadataInfo details={ep} />
                </div>
                {ep.duration && !ep.runtime && <span className="ml-3 shrink-0 text-[11px] text-[#8FA3B3]">{ep.duration}</span>}
              </Link>
            ))}
          </div>
        </section>

        {/* Community Comments & Related Titles */}
        <CommentsAndRelatedSection
          item={item}
          activeUnitLabel={
            item.kind === 'manga'
              ? `Chapter ${item.latestRelease.unitNumber}`
              : `Episode ${item.latestRelease.unitNumber}`
          }
        />
        </div>
      </div>
    </YumeAppShell>
  )
}
