import * as AvatarPrimitive from '@radix-ui/react-avatar'
import {
  Bell,
  Bookmark,
  BookOpen,
  Calendar,
  Compass,
  Download,
  Home,
  Languages,
  LogOut,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shuffle,
  Trophy,
  Users,
  X,
} from 'lucide-react'
import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CATALOG_ITEMS } from '../../services/catalogData'
import { useAuthStore } from '../../store/authStore'
import {
  getMediaDisplayTitle,
  getMediaRoutePath,
  useCatalogStore,
} from '../../store/catalogStore'
import { BrandWordmark } from '../ui/auth-primitives'

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'AS'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

const SIDEBAR_ITEMS = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/browse', label: 'Browse', icon: Compass },
  { to: '/manga', label: 'Manga', icon: BookOpen },
  { to: '/schedule', label: 'Schedule', icon: Calendar },
  { to: '/party', label: 'WatchTogether', icon: Users },
  { to: '/community', label: 'Community', icon: MessageSquare },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/torrents', label: 'Torrent', icon: Download },
  { to: '/profile', label: 'Watchlist', icon: Bookmark },
] as const

export function YumeAppShell({
  children,
  pageTitle,
}: {
  children: ReactNode
  pageTitle?: string
}) {
  const location = useLocation()
  const navigate = useNavigate()

  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const titleLanguage = useCatalogStore((s) => s.titleLanguage)
  const setTitleLanguage = useCatalogStore((s) => s.setTitleLanguage)
  const notifications = useCatalogStore((s) => s.notifications)
  const markAllNotificationsRead = useCatalogStore((s) => s.markAllNotificationsRead)
  const watchlistCount = useCatalogStore((s) => s.watchlistIds.length)

  const [sidebarExpanded, setSidebarExpanded] = useState(true)
  const [commandOpen, setCommandOpen] = useState(false)
  const [commandQuery, setCommandQuery] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)

  const displayName = user?.fullName || 'Anime Explorer'
  const unreadCount = notifications.filter((n) => !n.read).length

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandOpen((prev) => !prev)
      } else if (e.key === 'Escape') {
        setCommandOpen(false)
        setNotifOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const commandResults = useMemo(() => {
    const q = commandQuery.trim().toLowerCase()
    if (!q) return CATALOG_ITEMS.slice(0, 6)
    return CATALOG_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.nativeTitle.toLowerCase().includes(q) ||
        item.studio.toLowerCase().includes(q) ||
        item.genres.some((g) => g.toLowerCase().includes(q)),
    ).slice(0, 8)
  }, [commandQuery])

  const handleRandomPick = () => {
    const picked =
      CATALOG_ITEMS[Math.floor(Math.random() * CATALOG_ITEMS.length)] ??
      CATALOG_ITEMS[0]
    navigate(getMediaRoutePath(picked))
  }

  const handleSignOut = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-[#020509] text-[#EEF6FA]">
      {/* Collapsible Left Sidebar (YumeZone App Shell) */}
      <aside
        aria-label="YumeZone Sidebar Navigation"
        className={`sticky top-0 hidden h-screen shrink-0 flex-col justify-between border-r border-[#1B2938] bg-[#04080E] transition-all duration-200 lg:flex ${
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
                aria-label="Anime Sub Home"
                className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg border border-[#67E8F9]/35 bg-[#0F1823] text-xs font-extrabold text-[#67E8F9]"
              >
                AS
              </Link>
            )}
          </div>

          <nav aria-label="Sidebar links" className="mt-2 space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon
              const active = location.pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  title={item.label}
                  aria-current={active ? 'page' : undefined}
                  className={`auth-transition flex h-10 items-center gap-3 rounded-xl border px-3 text-xs font-semibold ${
                    active
                      ? 'border-[#38BDF8]/50 bg-[#0F1823] text-[#67E8F9]'
                      : 'border-transparent text-[#8FA3B3] hover:bg-[#0A1017] hover:text-[#EEF6FA]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {sidebarExpanded ? (
                    <span className="flex flex-1 items-center justify-between truncate">
                      <span>{item.label}</span>
                      {item.to === '/profile' ? (
                        <span className="rounded-full bg-[#67E8F9]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#67E8F9]">
                          {watchlistCount}
                        </span>
                      ) : null}
                    </span>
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
            className={`auth-transition flex h-10 items-center gap-3 rounded-xl border px-3 text-xs font-semibold ${
              location.pathname === '/settings'
                ? 'border-[#38BDF8]/50 bg-[#0F1823] text-[#67E8F9]'
                : 'border-transparent text-[#8FA3B3] hover:bg-[#0A1017] hover:text-[#EEF6FA]'
            }`}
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

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Header Bar */}
        <header className="sticky top-0 z-40 border-b border-[#1B2938] bg-[#020509]/92 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
            <div className="flex items-center gap-3">
              <Link to="/home" className="lg:hidden">
                <BrandWordmark />
              </Link>
              {pageTitle ? (
                <span className="hidden text-xs font-bold uppercase tracking-[0.18em] text-[#67E8F9] sm:inline">
                  {pageTitle}
                </span>
              ) : null}
            </div>

            {/* Center Global Ctrl+K Command Search Trigger */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open Global Search"
              className="auth-transition flex h-10 flex-1 max-w-md cursor-pointer items-center justify-between gap-2 rounded-full border border-[#162230] bg-[#0A1017] px-4 text-xs text-[#8FA3B3] hover:border-[#38BDF8]/60 hover:text-[#EEF6FA]"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
                <span className="truncate">Search anime, manga...</span>
              </span>
              <kbd className="hidden rounded border border-[#1B2938] bg-[#0F1823] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#67E8F9] sm:inline">
                Ctrl+K
              </kbd>
            </button>

            {/* Right Controls: Random, JP/EN Toggle, Notifications, Profile, Sign Out */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRandomPick}
                aria-label="Random Pick"
                title="Surprise Me (Random Pick)"
                className="auth-transition hidden h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#1B2938] bg-[#0A1017] px-3 text-xs font-semibold text-[#67E8F9] hover:border-[#38BDF8] sm:inline-flex"
              >
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Random</span>
              </button>

              <button
                type="button"
                onClick={() => setTitleLanguage(titleLanguage === 'EN' ? 'JP' : 'EN')}
                aria-label="Toggle Title Language"
                title="Switch English / Japanese Romaji titles"
                className="auth-transition inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-[#1B2938] bg-[#0A1017] px-3 text-xs font-bold text-[#EEF6FA] hover:border-[#38BDF8] hover:text-[#67E8F9]"
              >
                <Languages className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
                <span>{titleLanguage}</span>
              </button>

              {/* Notifications Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  aria-label="Notifications"
                  className="auth-transition relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#1B2938] bg-[#0A1017] text-[#8FA3B3] hover:border-[#38BDF8] hover:text-[#EEF6FA]"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  {unreadCount > 0 ? (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#67E8F9] text-[10px] font-extrabold text-[#02060B]">
                      {unreadCount}
                    </span>
                  ) : null}
                </button>

                {notifOpen ? (
                  <div
                    role="region"
                    aria-label="Notifications panel"
                    className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-2xl border border-[#38BDF8]/40 bg-[#0A1017] shadow-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-[#1B2938] px-4 py-3">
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
                    <div className="max-h-72 divide-y divide-[#1B2938]/70 overflow-y-auto">
                      {notifications.map((n) => (
                        <Link
                          key={n.id}
                          to={n.linkTo}
                          onClick={() => setNotifOpen(false)}
                          className="block p-3.5 hover:bg-[#0F1823]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#EEF6FA]">
                              {n.title}
                            </span>
                            {!n.read ? (
                              <span className="h-2 w-2 rounded-full bg-[#67E8F9]" />
                            ) : null}
                          </div>
                          <p className="mt-1 text-[11px] text-[#8FA3B3]">{n.body}</p>
                          <span className="mt-1 block text-[10px] text-[#5C7285]">
                            {n.createdAt}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <Link
                to="/profile"
                aria-label="Open User Profile"
                className="auth-transition hidden items-center gap-2 rounded-full border border-[#1B2938] bg-[#0F1823] px-3 py-1.5 hover:border-[#38BDF8] sm:flex"
              >
                <AvatarPrimitive.Root className="flex h-6 w-6 items-center justify-center rounded-full border border-[#67E8F9]/50 bg-[#0A1017] text-[11px] font-bold text-[#67E8F9]">
                  <AvatarPrimitive.Fallback>
                    {getInitials(displayName)}
                  </AvatarPrimitive.Fallback>
                </AvatarPrimitive.Root>
                <span className="max-w-[110px] truncate text-xs font-semibold text-[#EEF6FA]">
                  {displayName}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign Out"
                className="auth-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#1B2938] bg-[#0A1017] px-3 text-xs font-semibold text-[#EEF6FA] hover:border-[#F43F5E]/50 hover:text-[#FFF1F2]"
              >
                <LogOut className="h-3.5 w-3.5 text-[#8FA3B3]" aria-hidden="true" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            </div>
          </div>

          {/* Mobile Horizontal Quick Nav Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto border-t border-[#1B2938]/70 px-4 py-2 lg:hidden">
            {SIDEBAR_ITEMS.map((item) => {
              const active = location.pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                    active
                      ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                      : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
            <Link
              to="/settings"
              className="shrink-0 rounded-full border border-[#1B2938] bg-[#0A1017] px-3 py-1 text-[11px] font-semibold text-[#8FA3B3]"
            >
              Settings
            </Link>
          </div>
        </header>

        {/* Main Page Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-8">
          {children}
        </main>

        {/* Compact App Footer matching YumeZone */}
        <footer className="mt-12 border-t border-[#1B2938]/70 bg-[#020509] px-6 py-6">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-xs text-[#8FA3B3] sm:flex-row">
            <div className="flex items-center gap-4">
              <span className="font-bold text-[#EEF6FA]">Anime Sub</span>
              <span>·</span>
              <button
                type="button"
                onClick={() => setTitleLanguage(titleLanguage === 'EN' ? 'JP' : 'EN')}
                className="cursor-pointer font-semibold text-[#67E8F9] hover:underline"
              >
                Titles: {titleLanguage === 'EN' ? 'English (EN)' : 'Romaji (JP)'}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/schedule" className="hover:text-[#EEF6FA]">
                Schedule
              </Link>
              <Link to="/party" className="hover:text-[#EEF6FA]">
                WatchTogether
              </Link>
              <Link to="/community" className="hover:text-[#EEF6FA]">
                Community
              </Link>
              <Link to="/leaderboard" className="hover:text-[#EEF6FA]">
                Leaderboard
              </Link>
              <Link to="/torrents" className="hover:text-[#EEF6FA]">
                Torrents
              </Link>
              <Link to="/settings" className="hover:text-[#EEF6FA]">
                Settings
              </Link>
            </div>
          </div>
        </footer>
      </div>

      {/* Global Ctrl+K Command Palette Modal */}
      {commandOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global Command Search"
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#020509]/85 px-4 pt-20 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCommandOpen(false)
          }}
        >
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#38BDF8]/40 bg-[#0A1017] shadow-2xl">
            <div className="flex items-center gap-3 border-b border-[#1B2938] px-4 py-3">
              <Search className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
              <input
                type="search"
                autoFocus
                aria-label="Global search input"
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Type an anime, manga, studio, or genre..."
                className="w-full bg-transparent text-sm text-[#EEF6FA] placeholder-[#5C7285] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                aria-label="Close global search"
                className="cursor-pointer rounded-full p-1 text-[#8FA3B3] hover:text-[#EEF6FA]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-96 divide-y divide-[#1B2938]/70 overflow-y-auto">
              {commandResults.length === 0 ? (
                <p className="p-6 text-center text-xs text-[#8FA3B3]">
                  No matching titles found for “{commandQuery}”.
                </p>
              ) : (
                commandResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCommandOpen(false)
                      setCommandQuery('')
                      navigate(`/title/${item.id}`)
                    }}
                    className="auth-transition flex w-full cursor-pointer items-center gap-3.5 px-4 py-3 text-left hover:bg-[#0F1823]"
                  >
                    <img
                      src={item.posterUrl}
                      alt={item.title}
                      className="h-12 w-9 shrink-0 rounded border border-[#1B2938] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#EEF6FA]">
                        {getMediaDisplayTitle(item, titleLanguage)}
                      </p>
                      <p className="truncate text-xs text-[#8FA3B3]">
                        {item.format} · {item.studio} · ★ {item.rating}
                      </p>
                    </div>
                    <span className="rounded-full border border-[#67E8F9]/30 bg-[#0F1823] px-2.5 py-0.5 text-[10px] font-bold text-[#67E8F9]">
                      {item.kind === 'manga'
                        ? `CH ${item.subCount}`
                        : `SUB ${item.subCount}`}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
