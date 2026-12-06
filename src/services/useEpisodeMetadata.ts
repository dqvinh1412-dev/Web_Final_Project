import { useEffect, useState } from 'react'
import type { MediaItem } from '../types/catalog'
import { canLoadEpisodeMetadata, fetchEpisodeMetadata } from './episodeService'

export function useEpisodeMetadata(item?: MediaItem | null) {
  const [result, setResult] = useState<{
    item: MediaItem
    data: Awaited<ReturnType<typeof fetchEpisodeMetadata>>
  }>()
  useEffect(() => {
    if (!item || !canLoadEpisodeMetadata(item)) return
    let active = true
    void fetchEpisodeMetadata(item).then(data => {
      if (active) setResult({ item, data })
    })
    return () => { active = false }
  }, [item])

  const current = result?.item === item ? result : undefined
  const metadata = current?.data
  return {
    episodes: metadata?.episodes ?? (item?.format === 'MOVIE' ? [] : item?.episodes ?? []),
    loading: Boolean(item && canLoadEpisodeMetadata(item) && !current),
    fallback: Boolean(item?.kind === 'anime' && item.id !== 'morevna-demo' && !metadata),
    total: metadata?.total,
    movie: metadata?.movie,
    tmdb: metadata?.tmdb,
  }
}
