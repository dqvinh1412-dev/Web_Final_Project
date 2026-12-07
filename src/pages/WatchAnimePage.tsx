import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Moon,
  Search,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { PlaybackBadge } from '../components/media/PlaybackBadge'
import { PlaybackPlayer } from '../components/media/PlaybackPlayer'
import { museDandadanCandidateUrl, nextFullUnit, resolvePlayback } from '../services/playback'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { CommentsAndRelatedSection } from '../components/media/CommentsAndRelatedSection'
import { BrandWordmark } from '../components/ui/auth-primitives'
import { WATCHLIST_STATUS_LABELS } from '../services/catalogData'
import { useEpisodeMetadata } from '../services/useEpisodeMetadata'
import { EpisodeMetadataInfo, EpisodeMetadataStatus } from '../components/media/EpisodeMetadataInfo'
import { getMediaItemById, useCatalogStore } from '../store/catalogStore'
import type { WatchlistTrackingStatus } from '../types/catalog'

export function WatchAnimePage() {
  const { id } = useParams<{ id: string }>()
  return <WatchRoom key={id} id={id ?? ''} />
}

function formatDuration(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

function WatchRoom({ id }: { id: string }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedUnit = Number(searchParams.get('unit'))
  const item = getMediaItemById(id)

  const watchlistStatusById = useCatalogStore((s) => s.watchlistStatusById)
  const autoNextDefault = useCatalogStore((s) => s.autoNextDefault)
  const setWatchlistStatus = useCatalogStore((s) => s.setWatchlistStatus)

  const activeEpisodeNumber = Number.isSafeInteger(requestedUnit) && requestedUnit > 0
    ? requestedUnit : item?.latestRelease.unitNumber ?? 1
  function setActiveEpisodeNumber(unit: number) {
    const params = new URLSearchParams(searchParams)
    params.set('unit', String(unit))
    setSearchParams(params, { replace: true })
  }
  const [isLightsOff, setIsLightsOff] = useState(false)
  const [isTheaterMode, setIsTheaterMode] = useState(false)
  const [autoNext, setAutoNext] = useState(autoNextDefault)
  const [episodeFilterQuery, setEpisodeFilterQuery] = useState('')
  const [measurement, setMeasurement] = useState<{ key: string; seconds: number } | null>(null)
  const metadata = useEpisodeMetadata(item)
  const resolvedEpisodes = metadata.episodes
  const isLoadingEpisodes = metadata.loading

  const query = episodeFilterQuery.trim().toLowerCase()
  const filteredEpisodes = resolvedEpisodes.filter(ep =>
    String(ep.number).includes(query) || ep.title.toLowerCase().includes(query),
  )

  if (!item) {
    return <Navigate to="/" replace />
  }

  const currentEpisodeIndex = resolvedEpisodes.findIndex(
    (ep) => ep.number === activeEpisodeNumber,
  )
  const currentEpisode = resolvedEpisodes[currentEpisodeIndex]
  const playbackCredit = item.episodes.find(episode => episode.number === activeEpisodeNumber)
  const prevEpisode =
    currentEpisodeIndex > 0 ? resolvedEpisodes[currentEpisodeIndex - 1] : null
  const nextEpisode =
    currentEpisodeIndex >= 0 && currentEpisodeIndex < resolvedEpisodes.length - 1
      ? resolvedEpisodes[currentEpisodeIndex + 1]
      : null

  const currentTrackingStatus = watchlistStatusById[item.id] ?? ''
  const source = resolvePlayback(item, activeEpisodeNumber)
  const playbackKey = `${activeEpisodeNumber}/${source.transport}/${source.value}`
  const measured = measurement?.key === playbackKey ? measurement.seconds : null
  const runtime = item.format === 'MOVIE' ? metadata.movie?.runtime : currentEpisode?.runtime
  const catalogDuration = playbackCredit?.duration ?? currentEpisode?.duration
  const knownDuration = catalogDuration && /^(?:\d+:[0-5]\d:)?\d+:[0-5]\d$/.test(catalogDuration)
    && catalogDuration.split(':').some(part => Number(part) > 0) ? catalogDuration : null
  const durationLabel = measured ? `Duration: ${formatDuration(measured)}`
    : source.mode === 'full' && knownDuration ? `Listed duration: ${knownDuration}`
      : source.mode === 'full' && runtime && Number.isSafeInteger(runtime) && runtime > 0
        ? `Approx. runtime: ${runtime} min` : source.mode === 'full' ? 'Duration unavailable' : null

  return (
    <div
      data-lights-off={isLightsOff ? 'true' : 'false'}
      className={`min-h-screen transition-colors ${
        isLightsOff ? 'bg-[#010204] text-[#EEF6FA]' : 'bg-[#020509] text-[#EEF6FA]'
      }`}
    >
      {/* Top Broadcast Header */}
      <header className="sticky top-0 z-40 border-b border-[#1B2938] bg-[#020509]/90 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <BrandWordmark />
            <Link
              to="/home"
              className="auth-transition inline-flex items-center gap-1.5 rounded-full border border-[#1B2938] bg-[#0A1017] px-3.5 py-1.5 text-xs font-semibold text-[#8FA3B3] hover:border-[#38BDF8] hover:text-[#67E8F9]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Home Hub</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/profile"
              className="auth-transition rounded-full border border-[#1B2938] bg-[#0F1823] px-3.5 py-1.5 text-xs font-semibold text-[#67E8F9] hover:border-[#38BDF8]"
            >
              My Watchlist &amp; Profile
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-5 py-7 sm:px-8">
        {/* Title & Broadcast Quick Switches */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#67E8F9]">
              DEDICATED ANIME WATCH ROOM · {item.studio} · SOURCE:{' '}
              {item.videoSource.providerName}
            </span>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#EEF6FA] sm:text-3xl">
              {item.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={isLightsOff}
              onClick={() => setIsLightsOff((v) => !v)}
              className={`auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold ${
                isLightsOff
                  ? 'border-[#38BDF8] bg-[#67E8F9]/20 text-[#67E8F9]'
                  : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3] hover:text-[#EEF6FA]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lights Off</span>
            </button>

            <button
              type="button"
              aria-pressed={isTheaterMode}
              onClick={() => setIsTheaterMode((v) => !v)}
              className={`auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold ${
                isTheaterMode
                  ? 'border-[#38BDF8] bg-[#67E8F9]/20 text-[#67E8F9]'
                  : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3] hover:text-[#EEF6FA]'
              }`}
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Theater Mode</span>
            </button>

            {source.mode === 'full' && <button
              type="button"
              aria-pressed={autoNext}
              onClick={() => setAutoNext((v) => !v)}
              className={`auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold ${
                autoNext
                  ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                  : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3]'
              }`}
            >
              <span>Auto-Next: {autoNext ? 'ON' : 'OFF'}</span>
            </button>}


            <Link
              to={`/party?anime=${item.id}&ep=${activeEpisodeNumber}`}
              className="auth-transition inline-flex h-9 items-center gap-1.5 rounded-full border border-[#38BDF8]/50 bg-[#0F1823] px-3.5 text-xs font-bold text-[#67E8F9] hover:border-[#38BDF8] hover:bg-[#162230]"
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Watch Together</span>
            </Link>
          </div>
        </div>

        {/* CAP-1: 12-Column Cinema Player Stage + Searchable Episode Sidebar */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className={isTheaterMode ? 'min-w-0 lg:col-span-12' : 'min-w-0 lg:col-span-8'}>
            <div
              className={`flex flex-col justify-between overflow-hidden rounded-2xl border border-[#38BDF8]/40 bg-gradient-to-br ${item.accentGradient}`}
            >
              {/* Top Telemetry Bar inside Player */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1B2938]/80 bg-[#020509]/85 px-5 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#67E8F9]/40 bg-[#0F1823] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#67E8F9]">
                    {item.format === 'MOVIE' ? 'Movie' : item.id === 'morevna-demo' ? 'Collection' : 'Episode ' + activeEpisodeNumber}
                  </span>

                </div>

                <PlaybackBadge item={item} unit={activeEpisodeNumber} />
              </div>

              {/* Real HTML5 Video Element OR Official YouTube Embed Iframe */}
              <div className="relative aspect-video min-h-[200px] w-full bg-[#020509]">
                <PlaybackPlayer item={item} unit={activeEpisodeNumber}
                  onDuration={seconds => setMeasurement(seconds === null ? null : { key: playbackKey, seconds })}
                  onFullEnded={() => {
                  const next = nextFullUnit(item, activeEpisodeNumber, nextEpisode?.number)
                  if (autoNext && next) setActiveEpisodeNumber(next)
                }} />
              </div>

              {/* Episode Meta Bar & Prev / Next Episode Controls */}
              <div className="space-y-3 bg-[#020509]/90 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-[#EEF6FA] sm:text-lg">
                      {item.format === 'MOVIE' ? metadata.movie?.title ?? item.title
                        : item.id === 'morevna-demo' ? currentEpisode?.title
                          : currentEpisode?.title ? `Episode ${activeEpisodeNumber}: ${currentEpisode.title}`
                            : `Episode ${activeEpisodeNumber}`}
                    </h2>
                    <EpisodeMetadataInfo details={item.format === 'MOVIE' ? metadata.movie : currentEpisode} />
                  </div>

                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1B2938]/80 pt-3">
                  <button
                    type="button"
                    disabled={!prevEpisode}
                    onClick={() =>
                      prevEpisode && setActiveEpisodeNumber(prevEpisode.number)
                    }
                    className="auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#1B2938] bg-[#0A1017] px-3 text-xs font-semibold text-[#EEF6FA] hover:border-[#38BDF8] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Prev Episode</span>
                  </button>

                  <span className="text-xs font-semibold text-[#8FA3B3]">
                    {durationLabel}
                  </span>

                  <button
                    type="button"
                    disabled={!nextEpisode}
                    onClick={() =>
                      nextEpisode && setActiveEpisodeNumber(nextEpisode.number)
                    }
                    className="auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#1B2938] bg-[#0A1017] px-3 text-xs font-semibold text-[#EEF6FA] hover:border-[#38BDF8] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span>Next Episode</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {item.id === 'dandadan-overture' && (
              <a href={museDandadanCandidateUrl} target="_blank" rel="noreferrer"
                className="mt-3 inline-block text-xs text-cyan-300 underline">
                External Official Source · Muse Việt Nam
              </a>
            )}
            {(playbackCredit?.attribution ?? item.videoSource.attribution) ? (
              <p className="mt-3 text-xs leading-5 text-[#8FA3B3]">
                {playbackCredit?.attribution ?? item.videoSource.attribution}
                {(playbackCredit?.licenseName ?? item.videoSource.licenseName)
                  ? ` · ${playbackCredit?.licenseName ?? item.videoSource.licenseName}`
                  : ''}
                {(playbackCredit?.sourcePage ?? item.videoSource.sourcePage) ? (
                  <>
                    {' · '}
                    <a
                      href={playbackCredit?.sourcePage ?? item.videoSource.sourcePage}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#67E8F9] underline underline-offset-2"
                    >
                      Source
                    </a>
                  </>
                ) : null}
              </p>
            ) : null}

          </div>

          {/* Searchable Episode List Sidebar */}
          <aside
            aria-label="Episode List"
            className={`flex flex-col justify-between rounded-2xl border border-[#1B2938] bg-[#0A1017] p-4 ${
              isTheaterMode ? 'lg:col-span-12' : 'lg:col-span-4'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#EEF6FA]">
                  {item.format === 'MOVIE' ? 'Movie' : item.id === 'morevna-demo' ? 'Collection Works' : `Episodes (${isLoadingEpisodes ? '…' : resolvedEpisodes.length})`}
                </h2>

              </div>

              {item.format !== 'MOVIE' && <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8FA3B3]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Filter episodes"
                  value={episodeFilterQuery}
                  onChange={(e) => setEpisodeFilterQuery(e.target.value)}
                  placeholder="Filter episode number or title..."
                  className="h-9 w-full rounded-lg border border-[#162230] bg-[#020509] pl-8 pr-3 text-xs text-[#EEF6FA] placeholder-[#5C7285] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>}

              <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
                <EpisodeMetadataStatus {...metadata} />
                {!isLoadingEpisodes && item.format !== 'MOVIE' && filteredEpisodes.length === 0 && <p className="text-sm text-[#8FA3B3]">No matching results.</p>}
                {filteredEpisodes.map((ep) => {
                  const isCurrent = ep.number === activeEpisodeNumber
                  return (
                    <button
                      key={ep.number}
                      type="button"
                      aria-current={isCurrent ? 'true' : undefined}
                      onClick={() => setActiveEpisodeNumber(ep.number)}
                      className={`auth-transition flex w-full cursor-pointer items-center justify-between rounded-xl border p-3 text-left text-xs ${
                        isCurrent
                          ? 'border-[#38BDF8] bg-[#67E8F9]/15 text-[#67E8F9]'
                          : 'border-[#1B2938] bg-[#0F1823] text-[#EEF6FA] hover:border-[#38BDF8]/40'
                      }`}
                    >
                      <span className="min-w-0 break-words font-bold">
                        {item.id === 'morevna-demo' ? ep.title : `Ep ${ep.number}${ep.title ? ` · ${ep.title}` : ''}`}
                        {item.id === 'morevna-demo' && <span className="block font-normal text-[#8FA3B3]">{ep.number > 3 ? 'Independent work' : 'Morevna series'}</span>}
                        {ep.release && <span className="block capitalize font-normal text-[#8FA3B3]">{ep.release === 'unknown' ? 'Release date unknown' : ep.release}</span>}
                      </span>
                      <span className="ml-2 shrink-0 text-right text-[#8FA3B3]">
                        <PlaybackBadge item={item} unit={ep.number} />
                        {ep.duration && <span className="block">{ep.duration}</span>}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Inline Multi-Status Watchlist Selector */}
            <div className="mt-4 border-t border-[#1B2938] pt-4">
              <label
                htmlFor="watch-status-select"
                className="mb-1.5 block text-xs font-semibold text-[#8FA3B3]"
              >
                Watchlist Status
              </label>
              <select
                id="watch-status-select"
                aria-label={`Watchlist status for ${item.title}`}
                value={currentTrackingStatus}
                onChange={(e) => {
                  if (e.target.value) {
                    setWatchlistStatus(
                      item.id,
                      e.target.value as WatchlistTrackingStatus,
                    )
                  }
                }}
                className="h-10 w-full rounded-lg border border-[#1B2938] bg-[#0F1823] px-3 text-xs font-semibold text-[#EEF6FA] focus:border-[#38BDF8] focus:outline-none"
              >
                <option value="">+ Add to Watchlist...</option>
                {(
                  Object.entries(WATCHLIST_STATUS_LABELS) as [
                    WatchlistTrackingStatus,
                    string,
                  ][]
                ).map(([statusKey, label]) => (
                  <option key={statusKey} value={statusKey}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </aside>
        </div>

        {/* CAP-5 & CAP-6: Community Comments with Spoiler Guard & Related Recommendations */}
        <CommentsAndRelatedSection
          item={item}
          activeUnitLabel={`Episode ${activeEpisodeNumber}`}
        />
      </main>
    </div>
  )
}
