import { Check, Copy, Download, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { YumeAppShell } from '../components/layout/YumeAppShell'

const TORRENT_RELEASES = [
  {
    id: 'tor-1',
    title: '[SubsPlease] Solo Leveling S2 - 14 (1080p) [A1B2C3D4].mkv',
    source: 'SubsPlease',
    quality: '1080p',
    size: '1.42 GiB',
    seeders: 1842,
    leechers: 124,
    magnet: 'magnet:?xt=urn:btih:SOLOLEVELINGS2EP141080P',
  },
  {
    id: 'tor-2',
    title: '[Judas] Frieren Beyond Journey End - S01 Batch (1080p HEVC Dual-Audio)',
    source: 'Nyaa',
    quality: '1080p',
    size: '12.6 GiB',
    seeders: 965,
    leechers: 88,
    magnet: 'magnet:?xt=urn:btih:FRIERENS01BATCHDUALAUDIO',
  },
  {
    id: 'tor-3',
    title: '[Erai-raws] Dandadan - 12 [4K HDR][Multiple Subtitle].mkv',
    source: 'AnimeTosho',
    quality: '4K',
    size: '2.85 GiB',
    seeders: 740,
    leechers: 52,
    magnet: 'magnet:?xt=urn:btih:DANDADANEP124KHDR',
  },
  {
    id: 'tor-4',
    title: '[SubsPlease] One Piece - 1124 (1080p) [EGGHEAD].mkv',
    source: 'SubsPlease',
    quality: '1080p',
    size: '1.38 GiB',
    seeders: 2310,
    leechers: 215,
    magnet: 'magnet:?xt=urn:btih:ONEPIECEEP1124EGGHEAD',
  },
  {
    id: 'tor-5',
    title: '[Ember] Chainsaw Man Reze Arc Movie (4K HDR Multi-Sub).mkv',
    source: 'Nyaa',
    quality: '4K',
    size: '6.40 GiB',
    seeders: 1490,
    leechers: 173,
    magnet: 'magnet:?xt=urn:btih:CSMREZEMOVIE4KHDR',
  },
] as const

export function TorrentsPage() {
  const [sourceFilter, setSourceFilter] = useState<'All' | 'Nyaa' | 'SubsPlease' | 'AnimeTosho'>('All')
  const [qualityFilter, setQualityFilter] = useState<'All' | '1080p' | '4K'>('All')
  const [query, setQuery] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return TORRENT_RELEASES.filter((t) => {
      if (sourceFilter !== 'All' && t.source !== sourceFilter) return false
      if (qualityFilter !== 'All' && t.quality !== qualityFilter) return false
      if (q && !t.title.toLowerCase().includes(q)) return false
      return true
    })
  }, [qualityFilter, query, sourceFilter])

  const handleCopyMagnet = (id: string, magnet: string) => {
    setCopiedId(id)
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(magnet).catch(() => {})
    }
  }

  return (
    <YumeAppShell pageTitle="Torrent & DDL Indexer">
      <div className="space-y-7">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#67E8F9]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            NYAA · SUBSPLEASE · ANIMETOSHO AGGREGATOR
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#EEF6FA]">
            Torrent <span className="font-serif-accent text-[#67E8F9]">Releases</span>
          </h1>
        </div>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1B2938] bg-[#0A1017] p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Nyaa', 'SubsPlease', 'AnimeTosho'] as const).map((src) => (
              <button
                key={src}
                type="button"
                aria-pressed={sourceFilter === src}
                onClick={() => setSourceFilter(src)}
                className={`h-8 cursor-pointer rounded-full border px-3.5 text-xs font-semibold ${
                  sourceFilter === src
                    ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                    : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3]'
                }`}
              >
                {src}
              </button>
            ))}

            {(['All', '1080p', '4K'] as const).map((q) => (
              <button
                key={q}
                type="button"
                aria-pressed={qualityFilter === q}
                onClick={() => setQualityFilter(q)}
                className={`h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold ${
                  qualityFilter === q
                    ? 'border-[#38BDF8] bg-[#0F1823] text-[#67E8F9]'
                    : 'border-[#1B2938] bg-[#020509] text-[#8FA3B3]'
                }`}
              >
                {q === 'All' ? 'All Quality' : q}
              </button>
            ))}
          </div>

          <div className="relative w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8FA3B3]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search torrents"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter release title..."
              className="h-9 w-full rounded-full border border-[#162230] bg-[#020509] pl-8 pr-3 text-xs text-[#EEF6FA] placeholder-[#5C7285] focus:border-[#38BDF8] focus:outline-none"
            />
          </div>
        </section>

        <section aria-label="Torrent Results" className="space-y-3">
          {filtered.map((tor) => (
            <article
              key={tor.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-[#1B2938] bg-[#0A1017] p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
                  <span className="rounded-full bg-[#67E8F9]/15 px-2.5 py-0.5 text-[#67E8F9]">
                    {tor.source}
                  </span>
                  <span className="rounded bg-[#0F1823] px-2 py-0.5 text-[#EEF6FA]">
                    {tor.quality}
                  </span>
                  <span className="text-[#8FA3B3]">{tor.size}</span>
                  <span className="text-emerald-400">▲ {tor.seeders} SE</span>
                  <span className="text-[#F43F5E]">▼ {tor.leechers} LE</span>
                </div>
                <h2 className="truncate text-sm font-bold text-[#EEF6FA]">
                  {tor.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => handleCopyMagnet(tor.id, tor.magnet)}
                className="auth-transition inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#38BDF8]/50 bg-[#0F1823] px-3.5 text-xs font-bold text-[#67E8F9] hover:border-[#38BDF8]"
              >
                {copiedId === tor.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Magnet</span>
                  </>
                )}
              </button>
            </article>
          ))}
        </section>
      </div>
    </YumeAppShell>
  )
}
