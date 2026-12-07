import { MetadataCredits } from '../components/media/EpisodeMetadataInfo'
import { CheckCircle2, RefreshCw, Settings, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { YumeAppShell } from '../components/layout/YumeAppShell'
import { useAuthStore } from '../store/authStore'
import { useCatalogStore } from '../store/catalogStore'

type SettingsTab =
  | 'profile'
  | 'preferences'
  | 'appearance'
  | 'connections'
  | 'security'
  | 'danger'

export function SettingsPage() {
  const user = useAuthStore((s) => s.user)
  const titleLanguage = useCatalogStore((s) => s.titleLanguage)
  const setTitleLanguage = useCatalogStore((s) => s.setTitleLanguage)
  const blurNsfw = useCatalogStore((s) => s.blurNsfw)
  const setBlurNsfw = useCatalogStore((s) => s.setBlurNsfw)
  const autoNextDefault = useCatalogStore((s) => s.autoNextDefault)
  const setPlaybackDefaults = useCatalogStore((s) => s.setPlaybackDefaults)
  const syncExternalTracker = useCatalogStore((s) => s.syncExternalTracker)
  const resetCatalogState = useCatalogStore((s) => s.resetCatalogState)

  const [activeTab, setActiveTab] = useState<SettingsTab>('preferences')
  const [statusBanner, setStatusBanner] = useState<string | null>(null)

  const tabs: { id: SettingsTab; label: string }[] = [
    { id: 'profile', label: 'Profile' },
    { id: 'preferences', label: 'Preferences' },
    { id: 'appearance', label: 'Appearance' },
    { id: 'connections', label: 'Connections' },
    { id: 'security', label: 'Security' },
    { id: 'danger', label: 'Danger Zone' },
  ]

  return (
    <YumeAppShell pageTitle="Settings">
      <div className="space-y-7">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#67E8F9]">
            <Settings className="h-3.5 w-3.5" aria-hidden="true" />
            ACCOUNT &amp; PLAYER CONFIGURATION
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#EEF6FA]">
            Platform <span className="font-serif-accent text-[#67E8F9]">Settings</span>
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={activeTab === t.id}
              onClick={() => setActiveTab(t.id)}
              className={`h-9 cursor-pointer rounded-full border px-4 text-xs font-bold ${
                activeTab === t.id
                  ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                  : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {statusBanner ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-[#38BDF8]/50 bg-[#67E8F9]/10 px-4 py-3 text-xs font-semibold text-[#67E8F9]"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{statusBanner}</span>
          </div>
        ) : null}

        <section className="rounded-2xl border border-[#1B2938] bg-[#0A1017] p-6">
          {activeTab === 'profile' ? (
            <div className="space-y-3 text-sm">
              <h2 className="text-base font-bold text-[#EEF6FA]">Profile Identity</h2>
              <p className="text-xs text-[#8FA3B3]">
                Full Name: <strong className="text-[#EEF6FA]">{user?.fullName}</strong>
              </p>
              <p className="text-xs text-[#8FA3B3]">
                Email: <strong className="text-[#EEF6FA]">{user?.email}</strong>
              </p>
              <p className="text-xs text-[#8FA3B3]">
                Auth Provider: <strong className="text-[#67E8F9]">{user?.provider}</strong>
              </p>
            </div>
          ) : null}

          {activeTab === 'preferences' ? (
            <div className="space-y-5">
              <h2 className="text-base font-bold text-[#EEF6FA]">
                Playback &amp; Title Preferences
              </h2>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1B2938] pb-4">
                <div>
                  <p className="text-sm font-semibold text-[#EEF6FA]">Title Language</p>
                  <p className="text-xs text-[#8FA3B3]">
                    Switch catalog titles between English (EN) and Japanese Romaji (JP).
                  </p>
                </div>
                <div className="flex gap-2">
                  {(['EN', 'JP'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      aria-pressed={titleLanguage === lang}
                      onClick={() => {
                        setTitleLanguage(lang)
                        setStatusBanner(`Title language switched to ${lang}.`)
                      }}
                      className={`h-9 cursor-pointer rounded-xl border px-4 text-xs font-bold ${
                        titleLanguage === lang
                          ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                          : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3]'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-3">
                <span className="text-sm font-semibold text-[#EEF6FA]">
                  Auto-Next Episode
                </span>
                <input
                  type="checkbox"
                  checked={autoNextDefault}
                  onChange={(e) =>
                    setPlaybackDefaults({ autoNextDefault: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#67E8F9]"
                />
              </label>


              <label className="flex cursor-pointer items-center justify-between gap-3">
                <span className="text-sm font-semibold text-[#EEF6FA]">
                  18+ Blur Mature Manga Covers
                </span>
                <input
                  type="checkbox"
                  checked={blurNsfw}
                  onChange={(e) => setBlurNsfw(e.target.checked)}
                  className="h-4 w-4 accent-[#67E8F9]"
                />
              </label>
            </div>
          ) : null}

          {activeTab === 'appearance' ? (
            <div className="space-y-2">
              <h2 className="text-base font-bold text-[#EEF6FA]">Theme &amp; Cinema Mode</h2>
              <p className="text-xs text-[#8FA3B3]">
                Active Theme: <strong className="text-[#67E8F9]">Glacial Cyan Obsidian (Dark Cinema)</strong>
              </p>
            </div>
          ) : null}

          {activeTab === 'connections' ? (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-[#EEF6FA]">
                External Tracker Connections
              </h2>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    syncExternalTracker('anilist')
                    setStatusBanner('Connected & synced with AniList.')
                  }}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#38BDF8] bg-[#0F1823] px-4 text-xs font-bold text-[#67E8F9]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sync AniList</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    syncExternalTracker('mal')
                    setStatusBanner('Connected & synced with MyAnimeList.')
                  }}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#1B2938] bg-[#0F1823] px-4 text-xs font-bold text-[#EEF6FA]"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
                  <span>Sync MyAnimeList</span>
                </button>
              </div>
            </div>
          ) : null}

          {activeTab === 'security' ? (
            <div className="space-y-2">
              <h2 className="text-base font-bold text-[#EEF6FA]">JWT Session Security</h2>
              <p className="text-xs text-[#8FA3B3]">
                Protected by single-token Bearer JWT verification and bcrypt password hashing on Neon Lakebase Postgres.
              </p>
            </div>
          ) : null}

          {activeTab === 'danger' ? (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-[#F43F5E]">Danger Zone</h2>
              <p className="text-xs text-[#8FA3B3]">
                Reset local Watchlist, Continue Watching history, Community posts, and Preferences to defaults.
              </p>
              <button
                type="button"
                onClick={() => {
                  resetCatalogState()
                  setStatusBanner('Local catalog & preferences reset to default.')
                }}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#F43F5E]/60 bg-[#F43F5E]/10 px-4 text-xs font-bold text-[#FFF1F2]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Local Storage Data</span>
              </button>
            </div>
          ) : null}
        </section>
      </div>
      <section aria-label="Credits" className="mx-auto mt-6 max-w-5xl rounded-xl border border-[#1B2938] bg-[#0A1017] p-4">
        <h2 className="font-semibold text-[#EEF6FA]">Credits</h2>
        <MetadataCredits />
        <p className="text-xs text-[#8FA3B3]">Episode counts and release data from <a className="text-cyan-300 underline" href="https://anilist.co">AniList</a>.</p>
        <p className="text-xs text-[#8FA3B3]">Open animation by <a className="text-cyan-300 underline" href="https://morevnaproject.org/">Morevna Project</a>. Individual work and soundtrack credits are linked in Watch Room.</p>
      </section>
    </YumeAppShell>
  )
}
