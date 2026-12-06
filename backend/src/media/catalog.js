import { readFileSync } from 'node:fs'

export const catalog = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url), 'utf8'))
const byId = new Map(catalog.map(item => [item.id, item]))
export const findCatalogItem = id => typeof id === 'string' && byId.get(id) || undefined

export function filterCatalog({ kind, genre, airingDay, q } = {}) {
  const search = typeof q === 'string' ? q.trim().toLowerCase() : ''
  return catalog.filter(item =>
    ((kind !== 'anime' && kind !== 'manga') || item.kind === kind) &&
    (typeof genre !== 'string' || !genre || genre === 'All Genres' || item.genres.includes(genre)) &&
    (typeof airingDay !== 'string' || !airingDay || item.airingDay === airingDay) &&
    (!search || [item.title, item.nativeTitle, item.studio].some(value => value.toLowerCase().includes(search)))
  ).sort((a, b) => a.trendingRank - b.trendingRank)
}
