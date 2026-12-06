import { afterEach, expect, it, vi } from 'vitest'
import canonical from '../../backend/src/media/catalog.json'
import { CATALOG_ITEMS } from '../services/catalogData'
import { loadCatalog, reconcileCatalog } from '../services/catalogApi'
import { resolvePlayback } from '../services/playback'

afterEach(() => vi.unstubAllGlobals())

it('uses the same canonical items as Express and Prisma seed', () => {
  expect(CATALOG_ITEMS).toEqual(canonical)
  expect(CATALOG_ITEMS.filter(item => item.videoSource.playbackMode === 'trailer')).toHaveLength(16)
  expect(CATALOG_ITEMS.every(item => !item.videoSource.hlsStreamDescriptor)).toBe(true)
})

it('falls back if backend is unreachable, unsynced or returns an invalid payload', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
  expect(await loadCatalog(new AbortController().signal)).toBe(CATALOG_ITEMS)
  expect(reconcileCatalog({ items: [{ id: CATALOG_ITEMS[0].id, title: 'legacy' }] })).toBe(CATALOG_ITEMS)
  expect(reconcileCatalog({ catalogSource: 'repository', items: [] })).toEqual(CATALOG_ITEMS)
})

it('accepts validated display fields only and never alters bundled playback or episode IDs', () => {
  const local = CATALOG_ITEMS.find(row => row.id === 'morevna-demo')!
  const updated = reconcileCatalog({ catalogSource: 'repository', items: [
    { ...local, title: 'Updated title', posterUrl: 'https://example.test', episodes: [],
      videoSource: { directVideoUrl: 'https://example.test/old-stream' } },
    { id: 'unknown', kind: 'anime' },
  ] }).find(row => row.id === local.id)!
  expect(updated.title).toBe('Updated title')
  expect(updated.posterUrl).toBe(local.posterUrl)
  expect(updated.episodes).toBe(local.episodes)
  expect(resolvePlayback(updated, 3)).toEqual(resolvePlayback(local, 3))
})
