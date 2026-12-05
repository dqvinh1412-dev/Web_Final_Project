import * as AvatarPrimitive from '@radix-ui/react-avatar'
import {
  Bell,
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Download,
  ExternalLink,
  Flame,
  Home,
  Info,
  Languages,
  Layers,
  LogOut,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Search,
  Settings,
  Shuffle,
  Sparkles,
  Star,
  Trophy,
  Tv,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BrandWordmark } from '../components/ui/auth-primitives'
import { CATALOG_GENRES, CATALOG_ITEMS, WEEKDAYS } from '../services/catalogData'
import { useAuthStore } from '../store/authStore'
import {
  getMediaDisplayTitle,
  getMediaItemById,
  getMediaRoutePath,
  useCatalogStore,
} from '../store/catalogStore'
import type { AudioFilter, HubNavTab, MediaItem, WeekdayShort } from '../types/catalog'

const HOME_SIDEBAR_LINKS = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/browse', label: 'Browse', icon: Compass },
  { to: '/manga', label: 'Manga Hub', icon: BookOpen },
  { to: '/schedule', label: 'Schedule', icon: Calendar },
  { to: '/party', label: 'WatchTogether', icon: Users },
  { to: '/community', label: 'Community', icon: MessageSquare },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/torrents', label: 'Torrent', icon: Download },
  { to: '/profile', label: 'Watchlist', icon: Bookmark },
] as const

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'WN'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function ProtectedHomePage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const watchlistIds = useCatalogStore((s) => s.watchlistIds)
  const continueWatching = useCatalogStore((s) => s.continueWatching)
  const titleLanguage = useCatalogStore((s) => s.titleLanguage)
  const setTitleLanguage = useCatalogStore((s) => s.setTitleLanguage)
  const notifications = useCatalogStore((s) => s.notifications)
  const markAllNotificationsRead = useCatalogStore((s) => s.markAllNotificationsRead)
  const toggleWatchlist = useCatalogStore((s) => s.toggleWatchlist)
  const recordPlaybackProgress = useCatalogStore((s) => s.recordPlaybackProgress)
  const removeFromContinueWatching = useCatalogStore((s) => s.removeFromContinueWatching)

  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const [sidebarExpanded, setSidebarExpanded] = useState(true)
  const [notifOpen, setNotifOpen] = useState(false)
  const unreadNotifCount = notifications.filter((n) => !n.read).length

  const displayName = user?.fullName || 'Anime Explorer'
  const firstName = displayName.split(/\s+/)[0] || displayName

  // Navigation, search & filter states
  const [activeNavTab, setActiveNavTab] = useState<HubNavTab>('home')
  const [searchQuery, setSearchQuery] = useState('')
  const [spotlightIndex, setSpotlightIndex] = useState(0)
  const [selectedScheduleDay, setSelectedScheduleDay] = useState<WeekdayShort>('Sat')
  const [latestAudioFilter, setLatestAudioFilter] = useState<AudioFilter>('ALL')
  const [selectedGenre, setSelectedGenre] = useState<string>('All Genres')
  const [selectedFormat, setSelectedFormat] = useState<'ALL' | 'TV' | 'MOVIE' | 'MANGA'>('ALL')

  // Player / Quick Preview Modal state
  const [activeModalItem, setActiveModalItem] = useState<MediaItem | null>(null)
  const [activeUnitNumber, setActiveUnitNumber] = useState<number>(1)
  const [activeAudioServer, setActiveAudioServer] = useState<'SUB' | 'DUB'>('SUB')
  const [isPlayingStream, setIsPlayingStream] = useState<boolean>(true)

  const spotlightItems = useMemo(
    () =>
      CATALOG_ITEMS.filter((item) => item.isSpotlight).sort(
        (a, b) => (a.spotlightRank ?? 99) - (b.spotlightRank ?? 99),
      ),
    [],
  )

  const activeSpotlight = spotlightItems[spotlightIndex] ?? spotlightItems[0]

  const trendingItems = useMemo(
    () => [...CATALOG_ITEMS].sort((a, b) => a.trendingRank - b.trendingRank),
    [],
  )

  const scheduledDayItems = useMemo(
    () => CATALOG_ITEMS.filter((item) => item.airingDay === selectedScheduleDay),
    [selectedScheduleDay],
  )

  const latestReleaseItems = useMemo(() => {
    if (latestAudioFilter === 'ALL') return CATALOG_ITEMS
    return CATALOG_ITEMS.filter((item) => item.latestRelease.audio === latestAudioFilter)
  }, [latestAudioFilter])

  const filteredDiscoveryItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return CATALOG_ITEMS.filter((item) => {
      if (activeNavTab === 'anime' && item.kind !== 'anime') return false
      if (activeNavTab === 'manga' && item.kind !== 'manga') return false
      if (activeNavTab === 'watchlist' && !watchlistIds.includes(item.id)) return false

      if (selectedGenre !== 'All Genres' && !item.genres.includes(selectedGenre)) {
        return false
      }

      if (selectedFormat === 'TV' && item.format !== 'TV' && item.format !== 'ONA') {
        return false
      }
      if (selectedFormat === 'MOVIE' && item.format !== 'MOVIE') {
        return false
      }
      if (
        selectedFormat === 'MANGA' &&
        item.format !== 'MANGA' &&
        item.format !== 'MANHWA'
      ) {
        return false
      }

      if (normalizedQuery) {
        const matchesTitle = item.title.toLowerCase().includes(normalizedQuery)
        const matchesNative = item.nativeTitle.toLowerCase().includes(normalizedQuery)
        const matchesStudio = item.studio.toLowerCase().includes(normalizedQuery)
        const matchesGenre = item.genres.some((g) =>
          g.toLowerCase().includes(normalizedQuery),
        )
        return matchesTitle || matchesNative || matchesStudio || matchesGenre
      }

      return true
    })
  }, [activeNavTab, searchQuery, selectedFormat, selectedGenre, watchlistIds])

  const openModalForItem = (
    item: MediaItem,
    requestedUnit?: number,
    syncToHistory = true,
  ) => {
    const defaultUnit =
      requestedUnit ??
      item.latestRelease.unitNumber ??
      item.episodes[0]?.number ??
      1
    const defaultServer: 'SUB' | 'DUB' =
      item.latestRelease.audio === 'DUB' ? 'DUB' : 'SUB'

    setActiveModalItem(item)
    setActiveUnitNumber(defaultUnit)
    setActiveAudioServer(defaultServer)
    setIsPlayingStream(true)

    if (syncToHistory) {
      recordPlaybackProgress(
        item,
        defaultUnit,
        item.kind === 'manga' ? 'MANGA' : defaultServer,
      )
    }
  }

  const handleSelectEpisodeInModal = (unitNum: number) => {
    if (!activeModalItem) return
    setActiveUnitNumber(unitNum)
    setIsPlayingStream(true)
    recordPlaybackProgress(
      activeModalItem,
      unitNum,
      activeModalItem.kind === 'manga' ? 'MANGA' : activeAudioServer,
    )
  }

  const handleSwitchAudioServer = (server: 'SUB' | 'DUB') => {
    if (!activeModalItem) return
    setActiveAudioServer(server)
    recordPlaybackProgress(activeModalItem, activeUnitNumber, server)
  }

  const handleRandomPick = () => {
    const randomIndex = Math.floor(Math.random() * CATALOG_ITEMS.length)
    const picked = CATALOG_ITEMS[randomIndex] ?? CATALOG_ITEMS[0]
    navigate(getMediaRoutePath(picked))
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
      } else if (e.key === 'Escape') {
        setActiveModalItem(null)
        setNotifOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleSignOut = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const handlePrevSpotlight = () => {
    setSpotlightIndex((prev) =>
      prev === 0 ? spotlightItems.length - 1 : prev - 1,
    )
  }

  const handleNextSpotlight = () => {
    setSpotlightIndex((prev) =>
      prev === spotlightItems.length - 1 ? 0 : prev + 1,
    )
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedGenre('All Genres')
    setSelectedFormat('ALL')
    setActiveNavTab('home')
  }

  const isSpotlightSaved = activeSpotlight
    ? watchlistIds.includes(activeSpotlight.id)
    : false

  return (
    <div className="flex min-h-screen bg-[#020509] text-[#EEF6FA]">
      {/* YumeZone Collapsible Left Sidebar */}
      <aside
        aria-label="YumeZone Sidebar Navigation"
        className={`sticky top-0 hidden h-screen shrink-0 flex-col justify-between border-r border-[#1B2938] bg-[#04080E] transition-all duration-200 xl:flex ${
          sidebarExpanded ? 'w-56' : 'w-[72px]'
        }`}
      >
        <div className="flex flex-col gap-2 p-3">
          <div className="flex h-12 items-center justify-between px-1.5">
            {sidebarExpanded ? (
              <Link to="/">
                <BrandWordmark />
              </Link>
            ) : (
              <Link
                to="/"
                aria-label="Anime Sub Landing"
                className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg border border-[#67E8F9]/35 bg-[#0F1823] text-xs font-extrabold text-[#67E8F9]"
              >
                AS
              </Link>
            )}
          </div>

          <nav aria-label="Sidebar links" className="mt-2 space-y-1">
            {HOME_SIDEBAR_LINKS.map((item) => {
              const Icon = item.icon
              const active = item.to === '/home'
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  title={item.label}
                  className={`auth-transition flex h-10 items-center gap-3 rounded-xl border px-3 text-xs font-semibold ${
                    active
                      ? 'border-[#38BDF8]/50 bg-[#0F1823] text-[#67E8F9]'
                      : 'border-transparent text-[#8FA3B3] hover:bg-[#0A1017] hover:text-[#EEF6FA]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {sidebarExpanded ? (
                    <span className="truncate">{item.label}</span>
                  ) : null}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="space-y-1 border-t border-[#1B2938]/80 p-3">
          <Link
            to="/settings"
            title="Settings"
            className="auth-transition flex h-10 items-center gap-3 rounded-xl border border-transparent px-3 text-xs font-semibold text-[#8FA3B3] hover:bg-[#0A1017] hover:text-[#EEF6FA]"
          >
            <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
            {sidebarExpanded ? <span>Settings</span> : null}
          </Link>

          <button
            type="button"
            onClick={() => setSidebarExpanded((v) => !v)}
            aria-label={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
            className="auth-transition flex h-10 w-full cursor-pointer items-center gap-3 rounded-xl border border-transparent px-3 text-xs font-semibold text-[#8FA3B3] hover:bg-[#0A1017] hover:text-[#EEF6FA]"
          >
            {sidebarExpanded ? (
              <>
                <PanelLeftClose className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Collapse</span>
              </>
            ) : (
              <PanelLeftOpen className="mx-auto h-4 w-4 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
      {/* CAP-2 & CAP-4: YumeZone-Inspired Sticky Protected Hub Navbar + Random Pick */}
      <header className="sticky top-0 z-40 border-b border-[#1B2938] bg-[#020509]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-3 sm:px-8 lg:h-[68px] lg:flex-row lg:items-center lg:justify-between lg:py-0">
          <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-start lg:gap-6">
            <BrandWordmark />

            <nav
              aria-label="Main navigation"
              className="flex flex-wrap items-center gap-1.5"
            >
              {(
                [
                  { id: 'home', label: 'Home' },
                  { id: 'anime', label: 'Anime' },
                  { id: 'manga', label: 'Manga' },
                  { id: 'trending', label: 'Trending' },
                  { id: 'watchlist', label: 'Watchlist', count: watchlistIds.length },
                ] as const
              ).map((tab) => {
                const isActive = activeNavTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveNavTab(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                      isActive
                        ? 'border-[#38BDF8]/50 bg-[#0F1823] text-[#67E8F9]'
                        : 'border-transparent text-[#8FA3B3] hover:bg-[#0A1017] hover:text-[#EEF6FA]'
                    }`}
                  >
                    {isActive ? (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#67E8F9]" />
                    ) : null}
                    <span>{tab.label}</span>
                    {'count' in tab ? (
                      <span className="rounded-full bg-[#67E8F9]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#67E8F9]">
                        {tab.count}
                      </span>
                    ) : null}
                  </button>
                )
              })}

              {/* Browse Directory link */}
              <Link
                to="/browse"
                className="auth-transition inline-flex h-9 items-center gap-1.5 rounded-full border border-transparent px-3.5 text-xs font-semibold text-[#8FA3B3] hover:bg-[#0A1017] hover:text-[#67E8F9]"
              >
                <span>Browse</span>
              </Link>

              {/* CAP-4: Random Pick Button */}
              <button
                type="button"
                onClick={handleRandomPick}
                aria-label="Random Pick"
                className="auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#1B2938] bg-[#0A1017] px-3.5 text-xs font-semibold text-[#67E8F9] hover:border-[#38BDF8] hover:bg-[#0F1823]"
              >
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Random</span>
              </button>
            </nav>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end">
            {/* Instant Hub Search Bar */}
            <div className="relative flex-1 sm:w-56 sm:flex-initial">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8FA3B3]"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                role="searchbox"
                aria-label="Search anime, manga, or genre"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search (Ctrl+K)..."
                className="auth-transition h-10 w-full rounded-full border border-[#162230] bg-[#0A1017] pl-9 pr-8 text-xs text-[#EEF6FA] placeholder-[#5C7285] focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/25"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#8FA3B3] hover:text-[#EEF6FA]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTitleLanguage(titleLanguage === 'EN' ? 'JP' : 'EN')}
                aria-label="Toggle Title Language"
                className="auth-transition inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-[#1B2938] bg-[#0A1017] px-2.5 text-xs font-bold text-[#EEF6FA] hover:border-[#38BDF8] hover:text-[#67E8F9]"
              >
                <Languages className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
                <span>{titleLanguage}</span>
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  aria-label="Notifications"
                  className="auth-transition relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#1B2938] bg-[#0A1017] text-[#8FA3B3] hover:border-[#38BDF8] hover:text-[#EEF6FA]"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  {unreadNotifCount > 0 ? (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#67E8F9] text-[10px] font-extrabold text-[#02060B]">
                      {unreadNotifCount}
                    </span>
                  ) : null}
                </button>

                {notifOpen ? (
                  <div
                    role="region"
                    aria-label="Notifications panel"
                    className="absolute right-0 top-11 z-50 w-72 overflow-hidden rounded-2xl border border-[#38BDF8]/40 bg-[#0A1017] shadow-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-[#1B2938] px-4 py-2.5">
                      <span className="text-xs font-bold text-[#EEF6FA]">
                        Notifications
                      </span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="cursor-pointer text-[11px] font-semibold text-[#67E8F9] hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-64 divide-y divide-[#1B2938]/70 overflow-y-auto">
                      {notifications.map((n) => (
                        <Link
                          key={n.id}
                          to={n.linkTo}
                          onClick={() => setNotifOpen(false)}
                          className="block p-3 hover:bg-[#0F1823]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#EEF6FA]">
                              {n.title}
                            </span>
                            {!n.read ? (
                              <span className="h-2 w-2 rounded-full bg-[#67E8F9]" />
                            ) : null}
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#8FA3B3]">{n.body}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <Link
                to="/profile"
                aria-label="Open User Profile and Library"
                className="auth-transition flex items-center gap-2 rounded-full border border-[#1B2938] bg-[#0F1823] px-3 py-1.5 hover:border-[#38BDF8]"
              >
                <AvatarPrimitive.Root className="flex h-6 w-6 items-center justify-center rounded-full border border-[#67E8F9]/50 bg-[#0A1017] text-[11px] font-bold text-[#67E8F9]">
                  <AvatarPrimitive.Fallback>
                    {getInitials(displayName)}
                  </AvatarPrimitive.Fallback>
                </AvatarPrimitive.Root>
                <span className="max-w-[130px] truncate text-xs font-semibold text-[#EEF6FA]">
                  {displayName}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                className="auth-transition inline-flex h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border border-[#1B2938] bg-[#0A1017] px-3.5 text-xs font-semibold text-[#EEF6FA] hover:border-[#F43F5E]/50 hover:bg-[#0F1823] hover:text-[#FFF1F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
              >
                <LogOut className="h-3.5 w-3.5 text-[#8FA3B3]" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-5 py-7 sm:px-8 sm:py-10">
        {/* CAP-1: Multi-Slide Hero Spotlight Carousel */}
        {activeSpotlight ? (
          <section
            aria-label="Featured Spotlight"
            className="relative overflow-hidden rounded-2xl border border-[#1B2938] bg-[#0A1017] p-6 sm:p-9"
          >
            {/* Full-bleed AniList Banner / Poster Artwork Backdrop */}
            <img
              src={activeSpotlight.bannerUrl || activeSpotlight.posterUrl}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 transition-all duration-500"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#020509] via-[#020509]/85 to-[#020509]/40"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 78% 24%, rgba(56, 189, 248, 0.24) 0%, rgba(2, 5, 9, 0.65) 62%, #020509 100%)',
              }}
            />

            <div className="relative z-10 grid grid-cols-1 items-center gap-7 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#67E8F9]/35 bg-[#0F1823] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#67E8F9]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {activeSpotlight.spotlightLabel}
                  </span>
                  <span className="rounded-full border border-[#1B2938] bg-[#0F1823] px-2.5 py-0.5 text-[11px] font-bold text-[#EEF6FA]">
                    {activeSpotlight.qualityBadge}
                  </span>
                  <span className="rounded-full border border-[#1B2938] bg-[#0F1823] px-2.5 py-0.5 text-[11px] font-bold text-[#67E8F9]">
                    {activeSpotlight.kind === 'manga'
                      ? `CH ${activeSpotlight.subCount}`
                      : `SUB ${activeSpotlight.subCount}`}
                  </span>
                  {activeSpotlight.dubCount > 0 ? (
                    <span className="rounded-full border border-[#1B2938] bg-[#0F1823] px-2.5 py-0.5 text-[11px] font-bold text-[#8FA3B3]">
                      DUB {activeSpotlight.dubCount}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#1B2938] bg-[#0F1823] px-2.5 py-0.5 text-[11px] font-bold text-[#EEF6FA]">
                    <Star className="h-3 w-3 fill-[#67E8F9] text-[#67E8F9]" aria-hidden="true" />
                    {activeSpotlight.rating}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#8FA3B3]">
                    Welcome back,{' '}
                    <span className="font-serif-accent text-sm text-[#67E8F9]">
                      {firstName}
                    </span>{' '}
                    · {activeSpotlight.studio} · {activeSpotlight.releaseYear}
                  </p>
                  <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-[#EEF6FA] sm:text-4xl">
                    {getMediaDisplayTitle(activeSpotlight, titleLanguage)}
                  </h1>
                </div>

                <p className="max-w-2xl text-sm leading-relaxed text-[#8FA3B3]">
                  {activeSpotlight.synopsis}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openModalForItem(activeSpotlight)}
                    className="auth-transition cta-glow inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-[12px] bg-[#FFFFFF] px-5 text-xs font-extrabold text-[#02060B] hover:bg-[#EEF6FA] sm:text-sm"
                  >
                    {activeSpotlight.kind === 'manga' ? (
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    )}
                    <span>
                      {activeSpotlight.kind === 'manga'
                        ? `Read Now · Ch ${activeSpotlight.latestRelease.unitNumber}`
                        : `Watch Now · Ep ${activeSpotlight.latestRelease.unitNumber}`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWatchlist(activeSpotlight.id)}
                    className={`auth-transition inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-[12px] border px-4 text-xs font-semibold sm:text-sm ${
                      isSpotlightSaved
                        ? 'border-[#38BDF8] bg-[#67E8F9]/15 text-[#67E8F9]'
                        : 'border-[#1B2938] bg-[#0F1823] text-[#EEF6FA] hover:border-[#38BDF8]/40'
                    }`}
                  >
                    {isSpotlightSaved ? (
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

                  <Link
                    to={getMediaRoutePath(activeSpotlight)}
                    className="auth-transition inline-flex h-[44px] items-center gap-2 rounded-[12px] border border-[#1B2938] bg-[#0A1017]/80 px-4 text-xs font-semibold text-[#8FA3B3] hover:border-[#38BDF8]/40 hover:text-[#67E8F9] sm:text-sm"
                  >
                    <ExternalLink className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
                    <span>
                      {activeSpotlight.kind === 'manga'
                        ? 'Full Reader Room'
                        : 'Full Watch Room'}
                    </span>
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      openModalForItem(
                        activeSpotlight,
                        activeSpotlight.latestRelease.unitNumber,
                        false,
                      )
                    }
                    className="auth-transition inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-[12px] border border-[#1B2938] bg-[#0A1017]/80 px-4 text-xs font-semibold text-[#8FA3B3] hover:border-[#38BDF8]/40 hover:text-[#EEF6FA] sm:text-sm"
                  >
                    <Info className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
                    <span>Details</span>
                  </button>
                </div>
              </div>

              {/* Right Atmospheric Showcase Card & Carousel Controls */}
              <div className="relative overflow-hidden flex flex-col justify-between rounded-xl border border-[#67E8F9]/30 bg-gradient-to-br from-[#0F2438] via-[#0B1522] to-[#060B12] p-5 lg:col-span-4">
                <img
                  src={activeSpotlight.posterUrl}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020509] via-[#060B12]/80 to-[#060B12]/50"
                />
                <div className="relative z-10 flex items-start gap-3.5">
                  <img
                    src={activeSpotlight.posterUrl}
                    alt={activeSpotlight.title}
                    className="h-24 w-16 shrink-0 rounded-lg border border-[#67E8F9]/40 object-cover shadow-lg"
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#67E8F9]">
                        {activeSpotlight.format} · {activeSpotlight.status}
                      </span>
                      <span className="text-xs font-semibold text-[#8FA3B3]">
                        {spotlightIndex + 1} / {spotlightItems.length}
                      </span>
                    </div>
                    <p className="line-clamp-2 font-serif-accent text-lg text-[#EEF6FA]">
                      “{activeSpotlight.nativeTitle}”
                    </p>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {activeSpotlight.genres.map((genre) => (
                        <Link
                          key={genre}
                          to={`/browse?genre=${encodeURIComponent(genre)}`}
                          className="auth-transition rounded-full border border-[#1B2938] bg-[#0A1017]/90 px-2 py-0.5 text-[10px] font-medium text-[#8FA3B3] hover:border-[#38BDF8] hover:text-[#67E8F9]"
                        >
                          {genre}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-5 flex items-center justify-between border-t border-[#1B2938]/80 pt-3.5">
                  <div className="flex items-center gap-1.5">
                    {spotlightItems.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setSpotlightIndex(idx)}
                        aria-label={`Spotlight slide ${idx + 1}: ${slide.title}`}
                        className={`auth-transition h-2 cursor-pointer rounded-full ${
                          idx === spotlightIndex
                            ? 'w-6 bg-[#67E8F9]'
                            : 'w-2 bg-[#1B2938] hover:bg-[#5C7285]'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrevSpotlight}
                      aria-label="Previous spotlight"
                      className="auth-transition flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#1B2938] bg-[#0A1017] text-[#EEF6FA] hover:border-[#38BDF8] hover:text-[#67E8F9]"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextSpotlight}
                      aria-label="Next spotlight"
                      className="auth-transition flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#1B2938] bg-[#0A1017] text-[#EEF6FA] hover:border-[#38BDF8] hover:text-[#67E8F9]"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* CAP-3: Continue Watching & Reading Rail */}
        {continueWatching.length > 0 ? (
          <section
            aria-label="Continue Watching & Reading"
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
                <h2 className="text-lg font-bold tracking-tight text-[#EEF6FA]">
                  Continue Watching &amp; Reading
                </h2>
              </div>
              <span className="text-xs font-medium text-[#8FA3B3]">
                Synced automatically ({user?.email || 'active session'})
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {continueWatching.map((entry) => {
                const media = getMediaItemById(entry.mediaId)
                if (!media) return null

                return (
                  <article
                    key={entry.mediaId}
                    className="auth-transition group relative flex flex-col justify-between overflow-hidden rounded-[12px] border border-[#1B2938] bg-[#0A1017] p-4 hover:border-[#38BDF8]/40 hover:bg-[#0F1823]"
                  >
                    <img
                      src={media.bannerUrl || media.posterUrl}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-30"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020509] via-[#0A1017]/85 to-[#0A1017]/65"
                    />
                    <div className="relative z-10 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-[#67E8F9]/25 bg-[#0F1823]/90 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#67E8F9]">
                          {entry.badge}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold text-[#8FA3B3]">
                            {entry.progress}%
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromContinueWatching(entry.mediaId)}
                            aria-label={`Remove ${media.title} from continue watching`}
                            className="cursor-pointer rounded p-0.5 text-[#5C7285] hover:bg-[#1B2938] hover:text-[#F43F5E]"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => openModalForItem(media, entry.unitNumber)}
                        className="flex w-full cursor-pointer items-center gap-3 text-left"
                      >
                        <img
                          src={media.posterUrl}
                          alt=""
                          aria-hidden="true"
                          className="h-12 w-9 shrink-0 rounded border border-[#1B2938] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-1 text-sm font-bold text-[#EEF6FA] group-hover:text-[#67E8F9]">
                            {media.title}
                          </h3>
                          <p className="mt-1 truncate text-xs text-[#8FA3B3]">
                            {entry.meta}
                          </p>
                        </div>
                      </button>
                    </div>

                    <div className="relative z-10 mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#020509]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#67E8F9]"
                        style={{ width: `${entry.progress}%` }}
                      />
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        ) : null}

        {/* CAP-4: Trending Now Ranked Rail */}
        <section aria-label="Trending Now" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
              <h2 className="text-lg font-bold tracking-tight text-[#EEF6FA]">
                Trending <span className="font-serif-accent text-[#67E8F9]">Now</span>
              </h2>
            </div>
            <span className="text-xs font-medium text-[#8FA3B3]">
              Top Ranked Simulcasts &amp; Manhwa
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {trendingItems.slice(0, 5).map((item) => {
              const inList = watchlistIds.includes(item.id)
              return (
                <article
                  key={item.id}
                  className="auth-transition group flex flex-col justify-between overflow-hidden rounded-[12px] border border-[#1B2938] bg-[#0A1017] hover:border-[#38BDF8]/40 hover:bg-[#0F1823]"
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
                      <span className="rounded-full border border-[#67E8F9]/40 bg-[#020509]/85 px-2.5 py-0.5 text-[10px] font-extrabold tracking-widest text-[#67E8F9] backdrop-blur-sm">
                        #{String(item.trendingRank).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleWatchlist(item.id)}
                        aria-label={
                          inList
                            ? `Remove ${item.title} from watchlist`
                            : `Add ${item.title} to watchlist`
                        }
                        className={`auth-transition flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border backdrop-blur-sm ${
                          inList
                            ? 'border-[#38BDF8] bg-[#67E8F9]/25 text-[#67E8F9]'
                            : 'border-[#1B2938] bg-[#020509]/80 text-[#8FA3B3] hover:text-[#EEF6FA]'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-[#020509]/90 px-2 py-0.5 text-[10px] font-bold text-[#EEF6FA]">
                          {item.format}
                        </span>
                        <span className="rounded bg-[#0F1823]/95 px-2 py-0.5 text-[10px] font-bold text-[#67E8F9]">
                          {item.kind === 'manga'
                            ? `CH ${item.subCount}`
                            : `SUB ${item.subCount}`}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#020509]/85 px-2 py-0.5 text-xs font-bold text-[#EEF6FA]">
                        <Star
                          className="h-3 w-3 fill-[#67E8F9] text-[#67E8F9]"
                          aria-hidden="true"
                        />
                        {item.rating}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <button
                        type="button"
                        onClick={() => openModalForItem(item)}
                        className="cursor-pointer text-left"
                      >
                        <h3 className="line-clamp-1 text-sm font-bold text-[#EEF6FA] group-hover:text-[#67E8F9]">
                          {item.title}
                        </h3>
                      </button>
                      <p className="mt-1 line-clamp-1 text-xs text-[#8FA3B3]">
                        {item.genres.join(' · ')}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#1B2938]/60 pt-2.5 text-[11px] text-[#8FA3B3]">
                      <span>{item.studio}</span>
                      <Link
                        to={getMediaRoutePath(item)}
                        className="font-semibold text-[#67E8F9] hover:underline"
                      >
                        {item.kind === 'manga' ? 'Read' : 'Stream'} →
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* SPEC-platform-experience CAP-3: Weekly Simulcast Airing Schedule (Mon..Sun) */}
        <section aria-label="Weekly Simulcast Schedule" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
                <h2 className="text-lg font-bold tracking-tight text-[#EEF6FA]">
                  Weekly <span className="font-serif-accent text-[#67E8F9]">Simulcast</span>{' '}
                  Schedule
                </h2>
              </div>
              <Link
                to="/schedule"
                className="text-xs font-semibold text-[#67E8F9] hover:underline"
              >
                Full Schedule →
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {WEEKDAYS.map((day) => {
                const active = selectedScheduleDay === day
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedScheduleDay(day)}
                    className={`auth-transition h-8 cursor-pointer rounded-full border px-3.5 text-xs font-semibold ${
                      active
                        ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                        : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3] hover:text-[#EEF6FA]'
                    }`}
                  >
                    {day}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {scheduledDayItems.map((item) => (
              <article
                key={item.id}
                className="auth-transition group relative flex items-center justify-between gap-3 overflow-hidden rounded-xl border border-[#1B2938] bg-[#0A1017] p-3.5 hover:border-[#38BDF8]/40 hover:bg-[#0F1823]"
              >
                <img
                  src={item.bannerUrl || item.posterUrl}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 transition-opacity group-hover:opacity-25"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#020509]/95 via-[#0A1017]/85 to-[#0A1017]/75"
                />
                <img
                  src={item.posterUrl}
                  alt=""
                  aria-hidden="true"
                  className="relative z-10 h-14 w-10 shrink-0 rounded-lg border border-[#1B2938] object-cover"
                />
                <div className="relative z-10 min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-[#67E8F9]/30 bg-[#0F1823] px-2.5 py-0.5 text-[10px] font-bold text-[#67E8F9]">
                      {item.airingTimeJst}
                    </span>
                    <span className="truncate text-[11px] font-semibold text-[#8FA3B3]">
                      {item.studio}
                    </span>
                  </div>
                  <h3 className="truncate text-sm font-bold text-[#EEF6FA]">
                    {item.title}
                  </h3>
                  <p className="truncate text-xs text-[#8FA3B3]">
                    {item.latestRelease.unitLabel}
                  </p>
                </div>

                <Link
                  to={getMediaRoutePath(item)}
                  className="relative z-10 auth-transition inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-[#1B2938] bg-[#0F1823] px-3 text-xs font-bold text-[#67E8F9] hover:border-[#38BDF8]"
                >
                  {item.kind === 'manga' ? 'Read' : 'Watch'} →
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* CAP-5: Latest Episodes & Chapters Feed with SUB / DUB / Manga Tabs */}
        <section aria-label="Latest Episodes & Chapters" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Tv className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
              <h2 className="text-lg font-bold tracking-tight text-[#EEF6FA]">
                Latest <span className="font-serif-accent text-[#67E8F9]">Releases</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'SUB', label: 'SUB' },
                  { id: 'DUB', label: 'DUB' },
                  { id: 'MANGA', label: 'Manga' },
                ] as const
              ).map((tab) => {
                const active = latestAudioFilter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLatestAudioFilter(tab.id)}
                    className={`auth-transition h-8 cursor-pointer rounded-full border px-3.5 text-xs font-semibold ${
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
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {latestReleaseItems.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="auth-transition group relative flex items-center justify-between gap-3.5 overflow-hidden rounded-[12px] border border-[#1B2938] bg-[#0A1017] p-3.5 hover:border-[#38BDF8]/40 hover:bg-[#0F1823]"
              >
                <img
                  src={item.bannerUrl || item.posterUrl}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 transition-opacity group-hover:opacity-25"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#020509]/95 via-[#0A1017]/85 to-[#0A1017]/70"
                />
                <img
                  src={item.posterUrl}
                  alt=""
                  aria-hidden="true"
                  className="relative z-10 h-16 w-12 shrink-0 rounded-lg border border-[#1B2938] object-cover"
                />
                <div className="relative z-10 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#67E8F9]/30 bg-[#0F1823] px-2 py-0.5 text-[10px] font-bold text-[#67E8F9]">
                      {item.latestRelease.audio}
                    </span>
                    <span className="text-[11px] font-medium text-[#8FA3B3]">
                      {item.latestRelease.releasedAgo} · {item.latestRelease.durationOrPages}
                    </span>
                  </div>
                  <h3 className="mt-1 truncate text-sm font-bold text-[#EEF6FA]">
                    {item.title}
                  </h3>
                  <p className="truncate text-xs text-[#8FA3B3]">
                    {item.latestRelease.unitLabel}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openModalForItem(item, item.latestRelease.unitNumber)
                  }
                  className="relative z-10 auth-transition inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#1B2938] bg-[#0F1823] px-3.5 text-xs font-bold text-[#EEF6FA] hover:border-[#38BDF8] hover:text-[#67E8F9]"
                >
                  {item.kind === 'manga' ? (
                    <BookOpen className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
                  )}
                  <span>
                    {item.kind === 'manga'
                      ? `Ch ${item.latestRelease.unitNumber}`
                      : `Ep ${item.latestRelease.unitNumber}`}
                  </span>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* CAP-6 & CAP-7: Seasonal & Genre Discovery Catalog */}
        <section aria-label="Seasonal & Genre Discovery" className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
              <h2 className="text-lg font-bold tracking-tight text-[#EEF6FA]">
                Seasonal &amp; Genre{' '}
                <span className="font-serif-accent text-[#67E8F9]">Discovery</span>
              </h2>
              <span className="rounded-full border border-[#1B2938] bg-[#0A1017] px-2.5 py-0.5 text-xs font-semibold text-[#8FA3B3]">
                {filteredDiscoveryItems.length} titles
              </span>
            </div>

            {/* Format filter pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'ALL', label: 'All Formats' },
                  { id: 'TV', label: 'TV Series' },
                  { id: 'MOVIE', label: 'Movies' },
                  { id: 'MANGA', label: 'Manga & Manhwa' },
                ] as const
              ).map((fmt) => {
                const active = selectedFormat === fmt.id
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedFormat(fmt.id)}
                    className={`auth-transition h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold ${
                      active
                        ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                        : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3] hover:text-[#EEF6FA]'
                    }`}
                  >
                    {fmt.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Genre pill bar */}
          <div className="flex flex-wrap items-center gap-2">
            {CATALOG_GENRES.map((genre) => {
              const active = selectedGenre === genre
              return (
                <button
                  key={genre}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedGenre(genre)}
                  className={`auth-transition h-8 cursor-pointer rounded-full border px-3.5 text-xs font-semibold ${
                    active
                      ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                      : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3] hover:border-[#38BDF8]/30 hover:text-[#EEF6FA]'
                  }`}
                >
                  {genre}
                </button>
              )
            })}
          </div>

          {filteredDiscoveryItems.length === 0 ? (
            <div className="rounded-2xl border border-[#1B2938] bg-[#0A1017] p-8 text-center">
              <p className="text-sm font-semibold text-[#EEF6FA]">
                No titles match your active filters.
              </p>
              <p className="mt-1 text-xs text-[#8FA3B3]">
                Try clearing your search query or switching back to All Genres.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="auth-transition mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-[12px] border border-[#38BDF8] bg-[#0F1823] px-4 text-xs font-bold text-[#67E8F9] hover:bg-[#162230]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filteredDiscoveryItems.map((item) => {
                const saved = watchlistIds.includes(item.id)
                return (
                  <article
                    key={item.id}
                    className="auth-transition group flex flex-col justify-between overflow-hidden rounded-[12px] border border-[#1B2938] bg-[#0A1017] hover:border-[#38BDF8]/40 hover:bg-[#0F1823]"
                  >
                    <div
                      className={`relative flex h-52 flex-col justify-between overflow-hidden border-b border-[#1B2938] bg-gradient-to-br ${item.accentGradient} p-4`}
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
                        <span className="rounded-full border border-[#67E8F9]/30 bg-[#020509]/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#67E8F9] backdrop-blur-sm">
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

                      <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-[#020509]/90 px-2 py-0.5 text-[10px] font-bold text-[#67E8F9]">
                            {item.kind === 'manga'
                              ? `CH ${item.subCount}`
                              : `SUB ${item.subCount}`}
                          </span>
                          {item.dubCount > 0 ? (
                            <span className="rounded bg-[#020509]/90 px-2 py-0.5 text-[10px] font-bold text-[#8FA3B3]">
                              DUB {item.dubCount}
                            </span>
                          ) : null}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleWatchlist(item.id)}
                          aria-label={
                            saved
                              ? `Remove ${item.title} from watchlist`
                              : `Add ${item.title} to watchlist`
                          }
                          className={`auth-transition inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold backdrop-blur-sm ${
                            saved
                              ? 'border-[#38BDF8] bg-[#67E8F9]/25 text-[#67E8F9]'
                              : 'border-[#1B2938] bg-[#020509]/85 text-[#EEF6FA] hover:border-[#38BDF8]'
                          }`}
                        >
                          <Bookmark className="h-3 w-3" aria-hidden="true" />
                          <span>{saved ? 'Saved' : '+ List'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() => openModalForItem(item)}
                          className="cursor-pointer text-left"
                        >
                          <h3 className="line-clamp-1 text-sm font-bold text-[#EEF6FA] group-hover:text-[#67E8F9]">
                            {item.title}
                          </h3>
                        </button>
                        <p className="line-clamp-2 text-xs leading-relaxed text-[#8FA3B3]">
                          {item.synopsis}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#1B2938]/70 pt-3">
                        <Link
                          to={`/title/${item.id}`}
                          className="truncate text-[11px] font-semibold text-[#8FA3B3] hover:text-[#EEF6FA]"
                        >
                          Details
                        </Link>
                        <Link
                          to={getMediaRoutePath(item)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#67E8F9] hover:underline"
                        >
                          <span>
                            {item.kind === 'manga' ? 'Read Chapter' : 'Watch Episode'}
                          </span>
                        </Link>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </main>

      {/* CAP-7: Simulated HD Video Player / Manga Chapter Reader & Quick Preview Modal */}
      {activeModalItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-media-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#020509]/85 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveModalItem(null)
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#38BDF8]/40 bg-[#0A1017] shadow-2xl">
            {/* Simulated HD Player / Manga Reader Stage */}
            <div
              className={`relative flex min-h-[260px] flex-col justify-between border-b border-[#1B2938] bg-gradient-to-br ${activeModalItem.accentGradient} p-6`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#67E8F9]/40 bg-[#020509]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#67E8F9]">
                    {activeModalItem.kind === 'manga'
                      ? `NOW READING · CHAPTER ${activeUnitNumber}`
                      : `NOW STREAMING · EPISODE ${activeUnitNumber}`}
                  </span>
                  <span className="rounded-full border border-[#1B2938] bg-[#0F1823]/90 px-2.5 py-0.5 text-[11px] font-bold text-[#EEF6FA]">
                    SERVER: YUME-HD ({activeModalItem.qualityBadge})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveModalItem(null)}
                  aria-label="Close modal"
                  className="auth-transition flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#1B2938] bg-[#020509]/80 text-[#EEF6FA] hover:border-[#F43F5E] hover:text-[#F43F5E]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Center Real HTML5 Video / Reader Canvas */}
              <div className="my-4 flex flex-col items-center justify-center text-center">
                {activeModalItem.kind === 'anime' ? (
                  <div className="mb-3 aspect-video w-full max-w-2xl overflow-hidden rounded-xl border border-[#1B2938] bg-[#020509]">
                    {activeModalItem.videoSource.directVideoUrl ? (
                      <video
                        key={`${activeModalItem.id}-${activeUnitNumber}`}
                        src={activeModalItem.videoSource.directVideoUrl}
                        poster={activeModalItem.posterUrl}
                        controls
                        playsInline
                        className="h-full w-full object-cover"
                      />
                    ) : activeModalItem.videoSource.youtubeEmbedUrl &&
                      !activeModalItem.videoSource.youtubeEmbedUrl.includes('listType=search') ? (
                      <iframe
                        title={`${activeModalItem.title} official trailer`}
                        src={activeModalItem.videoSource.youtubeEmbedUrl}
                        className="h-full w-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : activeModalItem.videoSource.trailerSearchUrl ? (
                      <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                        <p className="text-xs font-semibold text-[#8FA3B3]">
                          Official trailer opens on YouTube.
                        </p>
                        <a
                          href={activeModalItem.videoSource.trailerSearchUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full bg-[#FFFFFF] px-4 py-2 text-xs font-extrabold text-[#02060B]"
                        >
                          Open Official Trailer
                        </a>
                      </div>
                    ) : (
                      <div className="flex h-full items-center justify-center px-6 text-center text-xs font-semibold text-[#8FA3B3]">
                        Full episode source unavailable for this title.
                      </div>
                    )}
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={() => setIsPlayingStream((p) => !p)}
                  className="auth-transition cta-glow flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#FFFFFF] text-[#02060B] hover:scale-105"
                  aria-label={isPlayingStream ? 'Pause stream' : 'Play stream'}
                >
                  {isPlayingStream ? (
                    <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                  )}
                </button>
                <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-[#67E8F9]">
                  {isPlayingStream
                    ? activeModalItem.kind === 'manga'
                      ? `Vertical Webtoon Reader Active (${activeModalItem.videoSource.providerName})`
                      : activeModalItem.videoSource.directVideoUrl
                        ? `Full playback (${activeModalItem.videoSource.providerName}) · Auto-Synced`
                        : `Official trailer (${activeModalItem.videoSource.providerName})`
                    : 'Paused'}
                </p>
              </div>

              {/* Bottom Player Controls & Audio Server Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1B2938]/80 pt-3">
                <div className="text-xs font-semibold text-[#EEF6FA]">
                  {activeModalItem.kind === 'manga'
                    ? `Chapter ${activeUnitNumber} · Page 14 / 48`
                    : `Episode ${activeUnitNumber} · 08:42 / 24:00`}
                </div>

                {activeModalItem.kind === 'anime' ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-[#8FA3B3]">
                      Audio:
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSwitchAudioServer('SUB')}
                      className={`h-7 cursor-pointer rounded-full border px-2.5 text-[11px] font-bold ${
                        activeAudioServer === 'SUB'
                          ? 'border-[#38BDF8] bg-[#67E8F9]/20 text-[#67E8F9]'
                          : 'border-[#1B2938] bg-[#020509]/80 text-[#8FA3B3]'
                      }`}
                    >
                      JP SUB
                    </button>
                    {activeModalItem.dubCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => handleSwitchAudioServer('DUB')}
                        className={`h-7 cursor-pointer rounded-full border px-2.5 text-[11px] font-bold ${
                          activeAudioServer === 'DUB'
                            ? 'border-[#38BDF8] bg-[#67E8F9]/20 text-[#67E8F9]'
                            : 'border-[#1B2938] bg-[#020509]/80 text-[#8FA3B3]'
                        }`}
                      >
                        EN DUB
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>

            {/* Metadata & Episode / Chapter Selector */}
            <div className="space-y-6 p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-1.5">
                  <h2
                    id="modal-media-title"
                    className="text-xl font-extrabold text-[#EEF6FA] sm:text-2xl"
                  >
                    {activeModalItem.title}
                  </h2>
                  <p className="text-xs font-medium text-[#8FA3B3]">
                    {activeModalItem.nativeTitle} · {activeModalItem.studio} ·{' '}
                    {activeModalItem.releaseYear} · ★ {activeModalItem.rating}
                  </p>
                  <p className="pt-1 text-sm leading-relaxed text-[#8FA3B3]">
                    {activeModalItem.synopsis}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={getMediaRoutePath(activeModalItem, activeUnitNumber)}
                    className="auth-transition inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-[12px] border border-[#38BDF8] bg-[#0F1823] px-4 text-xs font-bold text-[#67E8F9]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {activeModalItem.kind === 'manga'
                        ? 'Open Full Reader Room'
                        : 'Open Full Watch Room'}
                    </span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => toggleWatchlist(activeModalItem.id)}
                    className={`auth-transition inline-flex h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-[12px] border px-4 text-xs font-bold ${
                      watchlistIds.includes(activeModalItem.id)
                        ? 'border-[#38BDF8] bg-[#67E8F9]/15 text-[#67E8F9]'
                        : 'border-[#1B2938] bg-[#0F1823] text-[#EEF6FA]'
                    }`}
                  >
                    <Bookmark className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
                    <span>
                      {watchlistIds.includes(activeModalItem.id)
                        ? 'In Watchlist'
                        : '+ Watchlist'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Episode / Chapter Grid */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#8FA3B3]">
                  Select {activeModalItem.kind === 'manga' ? 'Chapter' : 'Episode'}
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {activeModalItem.episodes.map((ep) => {
                    const isCurrent = ep.number === activeUnitNumber
                    return (
                      <button
                        key={ep.number}
                        type="button"
                        onClick={() => handleSelectEpisodeInModal(ep.number)}
                        className={`auth-transition flex cursor-pointer items-center justify-between rounded-[10px] border p-3 text-left text-xs ${
                          isCurrent
                            ? 'border-[#38BDF8] bg-[#67E8F9]/15 text-[#67E8F9]'
                            : 'border-[#1B2938] bg-[#0F1823] text-[#EEF6FA] hover:border-[#38BDF8]/40'
                        }`}
                      >
                        <span className="truncate font-bold">
                          {activeModalItem.kind === 'manga'
                            ? `Ch ${ep.number}`
                            : `Ep ${ep.number}`}{' '}
                          · {ep.title}
                        </span>
                        <span className="ml-2 shrink-0 text-[11px] text-[#8FA3B3]">
                          {ep.duration}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      </div>
    </div>
  )
}
