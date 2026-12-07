import { resolvePlayback } from '../../services/playback'
import type { MediaItem } from '../../types/catalog'

export function PlaybackBadge({ item, unit }: { item: MediaItem; unit?: number }) {
  if (item.kind !== 'anime') return null
  const mode = resolvePlayback(item, unit ?? item.latestRelease.unitNumber).mode
  const label = {
    full: item.format === 'MOVIE' ? 'Full Movie' : 'Full Episode',
    trailer: 'Official Trailer',
    external: 'External Official Source',
    unavailable: 'Unavailable',
  }[mode]
  const collection = unit === undefined && item.id === 'morevna-demo' &&
    item.episodes.some(ep => resolvePlayback(item, ep.number).mode === 'full')
  const partial = unit === undefined && !collection && item.format !== 'MOVIE' &&
    item.episodes.some(ep => resolvePlayback(item, ep.number).mode === 'full')
  return <span className="inline-block rounded-full border border-[#67E8F9]/30 bg-[#0F1823] px-2 py-0.5 text-[11px] font-semibold text-[#A5F3FC]">
    {collection ? 'Open Anime' : partial ? 'Selected Episodes Available' : label}
  </span>
}
