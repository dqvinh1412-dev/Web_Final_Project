import { Flame, Star, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { YumeAppShell } from '../components/layout/YumeAppShell'
import { CATALOG_ITEMS } from '../services/catalogData'
import { getMediaDisplayTitle, useCatalogStore } from '../store/catalogStore'

const TOP_WATCHERS = [
  { rank: 1, name: 'ShadowMonarch', level: 84, tier: 'Legend', xp: 48920, streak: 62, episodes: 1420 },
  { rank: 2, name: 'FrierenMage', level: 76, tier: 'Legend', xp: 42150, streak: 48, episodes: 1185 },
  { rank: 3, name: 'KimDokja49', level: 68, tier: 'Platinum', xp: 36400, streak: 39, episodes: 980 },
  { rank: 4, name: 'GojoLimitless', level: 59, tier: 'Platinum', xp: 29840, streak: 27, episodes: 845 },
  { rank: 5, name: 'Minh Nguyen', level: 42, tier: 'Gold', xp: 18600, streak: 19, episodes: 512 },
] as const

export function LeaderboardPage() {
  const titleLanguage = useCatalogStore((s) => s.titleLanguage)
  const [boardTab, setBoardTab] = useState<'watchers' | 'anime'>('watchers')
  const [period, setPeriod] = useState<'Daily' | 'Weekly' | 'Monthly' | 'All Time'>('Weekly')

  const topAnime = [...CATALOG_ITEMS]
    .sort((a, b) => Number(b.rating) - Number(a.rating))
    .slice(0, 10)

  return (
    <YumeAppShell pageTitle="Rankings & XP Leaderboard">
      <div className="space-y-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#67E8F9]">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              ANIME SUB RANKINGS &amp; TIERS
            </span>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#EEF6FA]">
              Community <span className="font-serif-accent text-[#67E8F9]">Leaderboard</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-full border border-[#1B2938] bg-[#0A1017] p-0.5">
              <button
                type="button"
                aria-pressed={boardTab === 'watchers'}
                onClick={() => setBoardTab('watchers')}
                className={`h-8 cursor-pointer rounded-full px-4 text-xs font-bold ${
                  boardTab === 'watchers'
                    ? 'bg-[#0F1823] text-[#67E8F9]'
                    : 'text-[#8FA3B3]'
                }`}
              >
                Top Watchers
              </button>
              <button
                type="button"
                aria-pressed={boardTab === 'anime'}
                onClick={() => setBoardTab('anime')}
                className={`h-8 cursor-pointer rounded-full px-4 text-xs font-bold ${
                  boardTab === 'anime'
                    ? 'bg-[#0F1823] text-[#67E8F9]'
                    : 'text-[#8FA3B3]'
                }`}
              >
                Top Anime
              </button>
            </div>

            <div className="flex gap-1">
              {(['Daily', 'Weekly', 'Monthly', 'All Time'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={period === p}
                  onClick={() => setPeriod(p)}
                  className={`h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold ${
                    period === p
                      ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                      : 'border-[#1B2938] bg-[#0A1017] text-[#8FA3B3]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {boardTab === 'watchers' ? (
          <section aria-label="Top Watchers Leaderboard" className="space-y-3">
            {TOP_WATCHERS.map((w) => (
              <article
                key={w.rank}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1B2938] bg-[#0A1017] p-4"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#67E8F9]/40 bg-[#0F1823] text-sm font-black text-[#67E8F9]">
                    #{w.rank}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-[#EEF6FA]">{w.name}</h2>
                      <span className="rounded-full bg-[#67E8F9]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#67E8F9]">
                        {w.tier}
                      </span>
                    </div>
                    <p className="text-xs text-[#8FA3B3]">
                      Level {w.level} · {w.episodes} episodes watched ({period})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-5 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-[#EEF6FA]">
                    <Flame className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
                    {w.streak}d streak
                  </span>
                  <span className="rounded-full border border-[#1B2938] bg-[#0F1823] px-3 py-1 font-extrabold text-[#67E8F9]">
                    {w.xp.toLocaleString()} XP
                  </span>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section aria-label="Top Anime Leaderboard" className="space-y-3">
            {topAnime.map((item, idx) => (
              <Link
                key={item.id}
                to={`/title/${item.id}`}
                className="auth-transition flex items-center justify-between gap-4 rounded-2xl border border-[#1B2938] bg-[#0A1017] p-4 hover:border-[#38BDF8]/50 hover:bg-[#0F1823]"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#67E8F9]/40 bg-[#0F1823] text-sm font-black text-[#67E8F9]">
                    #{idx + 1}
                  </span>
                  <img
                    src={item.posterUrl}
                    alt={item.title}
                    className="h-14 w-10 shrink-0 rounded-lg border border-[#1B2938] object-cover"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-[#EEF6FA]">
                      {getMediaDisplayTitle(item, titleLanguage)}
                    </h2>
                    <p className="truncate text-xs text-[#8FA3B3]">
                      {item.format} · {item.studio} · {item.genres.join(' · ')}
                    </p>
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#1B2938] bg-[#0F1823] px-3 py-1 text-xs font-extrabold text-[#EEF6FA]">
                  <Star className="h-3.5 w-3.5 fill-[#67E8F9] text-[#67E8F9]" aria-hidden="true" />
                  {item.rating}
                </span>
              </Link>
            ))}
          </section>
        )}
      </div>
    </YumeAppShell>
  )
}
