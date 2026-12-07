import type { MediaItem } from '../types/catalog'
import catalog from '../../backend/src/media/catalog.json'

export const museDandadanCandidateUrl = 'https://www.youtube.com/watch?v=cyxyZnqDwTk'

// Catalog IDs identify the season/arc, including titles with legacy display names.
export const trailers: Readonly<Partial<Record<string, string>>> = Object.fromEntries(
  catalog.flatMap(item => {
    const videoId = item.videoSource.youtubeEmbedUrl.match(/^https:\/\/www\.youtube\.com\/embed\/([\w-]{11})$/)?.[1]
    return item.videoSource.playbackMode === 'trailer' && videoId ? [[item.id, videoId]] : []
  }),
)

export type Source = {
  mode: 'full' | 'trailer' | 'external' | 'unavailable'
  transport?: 'html5' | 'youtube'
  value?: string
  link?: string
}

export function resolvePlayback(item: MediaItem, unit: number): Source {
  if (item.kind !== 'anime') return { mode: 'unavailable' }
  const work = item.episodes.find(ep => ep.number === unit)
  const episodeVideoId = work?.youtubeEmbedUrl?.match(/^https:\/\/www\.youtube\.com\/embed\/([\w-]{11})$/)?.[1]
  if (episodeVideoId) return { mode: 'full', transport: 'youtube', value: episodeVideoId, link: 'https://www.youtube.com/watch?v=' + episodeVideoId }
  if (item.id === 'morevna-demo') {
    if (work?.directVideoUrl) return { mode: 'full', transport: 'html5', value: work.directVideoUrl, link: work.sourcePage }
    return work?.sourcePage ? { mode: 'external', link: work.sourcePage } : { mode: 'unavailable' }
  }
  const id = trailers[item.id]
  return id ? { mode: 'trailer', transport: 'youtube', value: id, link: 'https://www.youtube.com/watch?v=' + id } : { mode: 'unavailable' }
}

export function nextFullUnit(item: MediaItem, current: number, next?: number) {
  if (next && resolvePlayback(item, current).mode === 'full' && resolvePlayback(item, next).mode === 'full') return next
}
