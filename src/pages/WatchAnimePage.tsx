import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  FastForward,
  Film,
  Maximize2,
  Moon,
  Pause,
  Play,
  Search,
  Server,
  Tv,
  Users,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { CommentsAndRelatedSection } from '../components/media/CommentsAndRelatedSection'
import { BrandWordmark } from '../components/ui/auth-primitives'
import { WATCHLIST_STATUS_LABELS } from '../services/catalogData'
import { fetchEpisodeMetadata } from '../services/episodeService'
import { getMediaItemById, useCatalogStore } from '../store/catalogStore'
import type { MediaEpisode, WatchlistTrackingStatus } from '../types/catalog'

const STREAM_SERVERS = ['Yume-HD', 'VidStream', 'MegaCloud'] as const
const VIDEO_QUALITIES = ['1080p', '4K', '720p'] as const

export function WatchAnimePage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const item = getMediaItemById(id ?? '')
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const watchlistStatusById = useCatalogStore((s) => s.watchlistStatusById)
  const autoNextDefault = useCatalogStore((s) => s.autoNextDefault)
  const skipIntroDefault = useCatalogStore((s) => s.skipIntroDefault)
  const setWatchlistStatus = useCatalogStore((s) => s.setWatchlistStatus)
  const recordPlaybackProgress = useCatalogStore((s) => s.recordPlaybackProgress)

  const initialUnit =
    Number(searchParams.get('unit')) || item?.latestRelease.unitNumber || 1

  const [activeEpisodeNumber, setActiveEpisodeNumber] = useState<number>(initialUnit)
  const [activeServer, setActiveServer] =
    useState<(typeof STREAM_SERVERS)[number]>('Yume-HD')
  const [activeAudio, setActiveAudio] = useState<'SUB' | 'DUB'>('SUB')
  const [activeQuality, setActiveQuality] =
    useState<(typeof VIDEO_QUALITIES)[number]>('1080p')
  const [playerEngine, setPlayerEngine] = useState<'html5' | 'youtube'>(
    item?.videoSource.playbackMode === 'full' && item.videoSource.directVideoUrl
      ? 'html5'
      : 'youtube',
  )
  const [isLightsOff, setIsLightsOff] = useState(false)
  const [isTheaterMode, setIsTheaterMode] = useState(false)
  const [autoNext, setAutoNext] = useState(autoNextDefault)
  const [skipIntro, setSkipIntro] = useState(skipIntroDefault)
  const [isPlaying, setIsPlaying] = useState(true)
  const [episodeFilterQuery, setEpisodeFilterQuery] = useState('')
  const [episodeMetadata, setEpisodeMetadata] = useState<{
    itemId: string
    episodes: MediaEpisode[]
  } | null>(null)

  useEffect(() => {
    if (!item) return
    let cancelled = false

    void fetchEpisodeMetadata(item).then((episodes) => {
      if (!cancelled && episodes) {
        setEpisodeMetadata({ itemId: item.id, episodes })
      }
    })

    return () => {
      cancelled = true
    }
  }, [item])

  const resolvedEpisodes = useMemo(
    () =>
      episodeMetadata && episodeMetadata.itemId === item?.id
        ? episodeMetadata.episodes
        : item?.episodes ?? [],
    [episodeMetadata, item],
  )
  const isLoadingEpisodes =
    Boolean(item && item.kind === 'anime' && item.id !== 'morevna-demo') &&
    episodeMetadata?.itemId !== item?.id

  useEffect(() => {
    if (!item) return
    recordPlaybackProgress(item, activeEpisodeNumber, activeAudio)
  }, [activeAudio, activeEpisodeNumber, item, recordPlaybackProgress])

  const filteredEpisodes = useMemo(() => {
    if (!item) return []
    const q = episodeFilterQuery.trim().toLowerCase()
    if (!q) return resolvedEpisodes
    return resolvedEpisodes.filter(
      (ep) =>
        String(ep.number).includes(q) || ep.title.toLowerCase().includes(q),
    )
  }, [episodeFilterQuery, item, resolvedEpisodes])

  if (!item) {
    return <Navigate to="/" replace />
  }

  const currentEpisodeIndex = resolvedEpisodes.findIndex(
    (ep) => ep.number === activeEpisodeNumber,
  )
  const currentEpisode =
    resolvedEpisodes[currentEpisodeIndex] ?? resolvedEpisodes[0]
  const prevEpisode =
    currentEpisodeIndex > 0 ? resolvedEpisodes[currentEpisodeIndex - 1] : null
  const nextEpisode =
    currentEpisodeIndex >= 0 && currentEpisodeIndex < resolvedEpisodes.length - 1
      ? resolvedEpisodes[currentEpisodeIndex + 1]
      : null

  const currentTrackingStatus = watchlistStatusById[item.id] ?? ''
  const episodeDirectVideoUrl =
    currentEpisode?.directVideoUrl ?? item.videoSource.directVideoUrl
  const episodeYoutubeEmbedUrl =
    currentEpisode?.youtubeEmbedUrl ?? item.videoSource.youtubeEmbedUrl
  const episodePlaybackMode =
    currentEpisode?.directVideoUrl || currentEpisode?.youtubeEmbedUrl
      ? 'full'
      : item.videoSource.playbackMode ?? 'trailer'
  const playbackMode = episodePlaybackMode
  const canPlayFullVideo =
    playbackMode === 'full' &&
    Boolean(episodeDirectVideoUrl || episodeYoutubeEmbedUrl)
  const hasEmbeddableFullVideo =
    canPlayFullVideo && Boolean(episodeYoutubeEmbedUrl)
  const canPlayTrailer = playbackMode === 'trailer' && Boolean(item.videoSource.youtubeEmbedUrl)
  const hasEmbeddableTrailer =
    canPlayTrailer && !item.videoSource.youtubeEmbedUrl.includes('listType=search')

  const handleTogglePlayPause = () => {
    setIsPlaying((prev) => {
      const next = !prev
      if (videoRef.current) {
        if (next) {
          void videoRef.current.play().catch(() => {})
        } else {
          videoRef.current.pause()
        }
      }
      return next
    })
  }

  return (
    <div
      data-lights-off={isLightsOff ? 'true' : 'false'}
      className={`min-h-screen transition-colors ${
        isLightsOff ? 'bg-[#010204] text-[#EEF6FA]' : 'bg-[#020509] text-[#EEF6FA]'
      }`}
    >
      {/* Top Broadcast Header */}
      <header className="sticky top-0 z-40 border-b border-[#1B2938] bg-[#020509]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-5">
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

            <button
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
            </button>

            <button
              type="button"
              aria-pressed={skipIntro}
              onClick={() => setSkipIntro((v) => !v)}
              className={`auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold ${
                skipIntro
                  ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                  : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3]'
              }`}
            >
              <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Skip Intro: {skipIntro ? 'ON' : 'OFF'}</span>
            </button>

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
          <div className={isTheaterMode ? 'lg:col-span-12' : 'lg:col-span-8'}>
            <div
              className={`flex flex-col justify-between overflow-hidden rounded-2xl border border-[#38BDF8]/40 bg-gradient-to-br ${item.accentGradient}`}
            >
              {/* Top Telemetry Bar inside Player */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1B2938]/80 bg-[#020509]/85 px-5 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#67E8F9]/40 bg-[#0F1823] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#67E8F9]">
                    NOW STREAMING · EPISODE {activeEpisodeNumber}
                  </span>
                  <span className="rounded-full border border-[#1B2938] bg-[#0A1017] px-3 py-1 text-xs font-bold text-[#EEF6FA]">
                    {activeServer} · {activeQuality} · {activeAudio}
                  </span>
                </div>

                {/* Switch between full open video and official trailer embed */}
                <div className="flex items-center gap-1.5">
                  {canPlayFullVideo ? (
                    <button
                      type="button"
                      aria-pressed={
                        playerEngine ===
                        (episodeDirectVideoUrl ? 'html5' : 'youtube')
                      }
                      onClick={() =>
                        setPlayerEngine(
                          episodeDirectVideoUrl ? 'html5' : 'youtube',
                        )
                      }
                      className={`auth-transition inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-bold ${
                        playerEngine === 'html5'
                          ? 'border-[#38BDF8] bg-[#67E8F9]/20 text-[#67E8F9]'
                          : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3]'
                      }`}
                    >
                      <Film className="h-3 w-3" aria-hidden="true" />
                      <span>Full Episode</span>
                    </button>
                  ) : null}
                  {canPlayTrailer ? (
                    <button
                      type="button"
                      aria-pressed={playerEngine === 'youtube'}
                      onClick={() => setPlayerEngine('youtube')}
                      className={`auth-transition inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-bold ${
                        playerEngine === 'youtube'
                          ? 'border-[#38BDF8] bg-[#67E8F9]/20 text-[#67E8F9]'
                          : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3]'
                      }`}
                    >
                      <Tv className="h-3 w-3" aria-hidden="true" />
                      <span>Official Trailer</span>
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Real HTML5 Video Element OR Official YouTube Embed Iframe */}
              <div className="relative aspect-video w-full bg-[#020509]">
                {playerEngine === 'html5' && episodeDirectVideoUrl ? (
                  <video
                    ref={videoRef}
                    key={`${item.id}-${activeEpisodeNumber}-${activeServer}`}
                    src={episodeDirectVideoUrl}
                    poster={item.posterUrl}
                    controls
                    playsInline
                    onEnded={() => {
                      if (autoNext && nextEpisode) {
                        setActiveEpisodeNumber(nextEpisode.number)
                      }
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : hasEmbeddableFullVideo || hasEmbeddableTrailer ? (
                  <iframe
                    title={`${item.title} official trailer`}
                    src={episodeYoutubeEmbedUrl}
                    className="h-full w-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : canPlayTrailer && item.videoSource.trailerSearchUrl ? (
                  <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
                    <Tv className="h-10 w-10 text-[#67E8F9]" aria-hidden="true" />
                    <p className="max-w-md text-sm font-semibold text-[#EEF6FA]">
                      The official trailer opens on YouTube.
                    </p>
                    <a
                      href={item.videoSource.trailerSearchUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-[#FFFFFF] px-4 py-2 text-xs font-extrabold text-[#02060B]"
                    >
                      Open Official Trailer
                    </a>
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
                    <Film className="h-10 w-10 text-[#67E8F9]" aria-hidden="true" />
                    <p className="max-w-md text-sm font-semibold text-[#EEF6FA]">
                      Full episode playback is not available for this title.
                    </p>
                    <p className="max-w-md text-xs text-[#8FA3B3]">
                      This demo only plays full video from an openly licensed source or embeds an official trailer.
                    </p>
                  </div>
                )}
              </div>

              {/* Episode Meta Bar & Prev / Next Episode Controls */}
              <div className="space-y-3 bg-[#020509]/90 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-[#EEF6FA] sm:text-lg">
                      Episode {activeEpisodeNumber}: {currentEpisode?.title}
                    </h2>
                    <p className="text-xs text-[#67E8F9]">
                      {skipIntro ? 'Intro Auto-Skipped (01:30) · ' : ''}
                      {canPlayFullVideo
                        ? `Full episode · ${item.videoSource.providerName}`
                        : 'Official trailer mode · Full episode source unavailable'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleTogglePlayPause}
                    aria-label={isPlaying ? 'Pause episode' : 'Play episode'}
                    className="auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#38BDF8]/50 bg-[#0F1823] px-3.5 text-xs font-bold text-[#67E8F9]"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Play</span>
                      </>
                    )}
                  </button>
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
                    Duration: {currentEpisode?.duration ?? '24:00'}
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

            {(currentEpisode?.attribution ?? item.videoSource.attribution) ? (
              <p className="mt-3 text-xs leading-5 text-[#8FA3B3]">
                {currentEpisode?.attribution ?? item.videoSource.attribution}
                {(currentEpisode?.licenseName ?? item.videoSource.licenseName)
                  ? ` · ${currentEpisode?.licenseName ?? item.videoSource.licenseName}`
                  : ''}
                {(currentEpisode?.sourcePage ?? item.videoSource.sourcePage) ? (
                  <>
                    {' · '}
                    <a
                      href={currentEpisode?.sourcePage ?? item.videoSource.sourcePage}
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

            {/* Broadcast Server, Audio & Quality Control Deck */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1B2938] bg-[#0A1017] p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8FA3B3]">
                  <Server className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
                  Server:
                </span>
                {STREAM_SERVERS.map((srv) => (
                  <button
                    key={srv}
                    type="button"
                    aria-pressed={activeServer === srv}
                    onClick={() => setActiveServer(srv)}
                    className={`auth-transition h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold ${
                      activeServer === srv
                        ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                        : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3] hover:text-[#EEF6FA]'
                    }`}
                  >
                    {srv}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-[#8FA3B3]">Audio:</span>
                {(['SUB', 'DUB'] as const).map((aud) => (
                  <button
                    key={aud}
                    type="button"
                    aria-pressed={activeAudio === aud}
                    onClick={() => setActiveAudio(aud)}
                    className={`auth-transition h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold ${
                      activeAudio === aud
                        ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                        : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3]'
                    }`}
                  >
                    {aud === 'SUB' ? 'JP SUB' : 'EN DUB'}
                  </button>
                ))}

                <span className="ml-2 text-xs font-bold text-[#8FA3B3]">Quality:</span>
                {VIDEO_QUALITIES.map((q) => (
                  <button
                    key={q}
                    type="button"
                    aria-pressed={activeQuality === q}
                    onClick={() => setActiveQuality(q)}
                    className={`auth-transition h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold ${
                      activeQuality === q
                        ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                        : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3]'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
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
                  Episodes ({isLoadingEpisodes ? '…' : resolvedEpisodes.length})
                </h2>
                <span className="text-xs font-semibold text-[#67E8F9]">
                  {item.qualityBadge}
                </span>
              </div>

              <div className="relative">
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
              </div>

              <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
                {filteredEpisodes.map((ep) => {
                  const isCurrent = ep.number === activeEpisodeNumber
                  return (
                    <button
                      key={ep.number}
                      type="button"
                      onClick={() => setActiveEpisodeNumber(ep.number)}
                      className={`auth-transition flex w-full cursor-pointer items-center justify-between rounded-xl border p-3 text-left text-xs ${
                        isCurrent
                          ? 'border-[#38BDF8] bg-[#67E8F9]/15 text-[#67E8F9]'
                          : 'border-[#1B2938] bg-[#0F1823] text-[#EEF6FA] hover:border-[#38BDF8]/40'
                      }`}
                    >
                      <span className="truncate font-bold">
                        Ep {ep.number} · {ep.title}
                      </span>
                      <span className="ml-2 shrink-0 text-[11px] text-[#8FA3B3]">
                        {ep.duration}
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
