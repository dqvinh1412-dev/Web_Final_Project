import type { MediaItem } from '../types/catalog'

export const museDandadanCandidateUrl = 'https://www.youtube.com/watch?v=cyxyZnqDwTk'

// Catalog IDs identify the season/arc, including titles with legacy display names.
export const trailers: Readonly<Partial<Record<string, string>>> = {
  'solo-leveling-s2': 'byJ7pxxhaDY',
  'frieren-beyond': 'tR8YH0G67Rk',
  'dandadan-overture': 'rJo1MnsuxyY',
  'jujutsu-kaisen-shibuya': '9OhV3IWUsxE',
  'cyberpunk-edgerunners': 'ax5YUmkWf_Y',
  'apothecary-diaries': 'oyHqh8ue4zw',
  'blue-box-romance': 'uvvYMBLY-w4',
  'chainsaw-man-reze': 'pv8A7eubPQQ',
  'one-piece-egghead': 'z9pIx3Yt1H0',
  'attack-on-titan-final': 'MUCN-JwUvbY',
  'demon-slayer-hashira': '7w5Vfjozzb8',
  'vinland-saga-s2': '6pX93dXfH9s',
  'bleach-tybw': 'fzR82oXbjnY',
  'oshi-no-ko-s2': 'QMuajQlx64c',
  'kaiju-no-8': '7n_mFVPeApw',
  'sakamoto-days': 'CdnMoPIgC5s',
}

export type Source = {
  mode: 'full' | 'trailer' | 'external' | 'unavailable'
  transport?: 'html5' | 'youtube'
  value?: string
  link?: string
}

export function resolvePlayback(item: MediaItem, unit: number): Source {
  if (item.kind !== 'anime') return { mode: 'unavailable' }
  if (item.id === 'morevna-demo') {
    const work = item.episodes.find(ep => ep.number === unit)
    if (work?.directVideoUrl) return { mode: 'full', transport: 'html5', value: work.directVideoUrl, link: work.sourcePage }
    const id = work?.youtubeEmbedUrl?.match(/^https:\/\/www\.youtube\.com\/embed\/([\w-]{11})$/)?.[1]
    if (id) return { mode: 'full', transport: 'youtube', value: id, link: 'https://www.youtube.com/watch?v=' + id }
    return work?.sourcePage ? { mode: 'external', link: work.sourcePage } : { mode: 'unavailable' }
  }
  const id = trailers[item.id]
  return id ? { mode: 'trailer', transport: 'youtube', value: id, link: 'https://www.youtube.com/watch?v=' + id } : { mode: 'unavailable' }
}

export function nextFullUnit(item: MediaItem, current: number, next?: number) {
  if (next && resolvePlayback(item, current).mode === 'full' && resolvePlayback(item, next).mode === 'full') return next
}
