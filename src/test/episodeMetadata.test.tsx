import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, it, expect, vi } from 'vitest'
import { CATALOG_ITEMS } from '../services/catalogData'
import { fetchEpisodeMetadata } from '../services/episodeService'
import { useEpisodeMetadata } from '../services/useEpisodeMetadata'
import { resolvePlayback } from '../services/playback'

const item = (id: string) => CATALOG_ITEMS.find(entry => entry.id === id)!
const oshi = item('oshi-no-ko-s2')
const anime = (id = 166531, idMal = 55791) => Response.json({ data: { Media: {
  id, idMal, episodes: 13, status: 'RELEASING', nextAiringEpisode: { episode: 3 },
} } })
const tmdb = () => Response.json({ status: 'ok', episodes: [
  { number: 1, title: 'Fixture first episode', runtime: 24, overview: 'From provider' },
] })

afterEach(() => vi.unstubAllGlobals())

it('keeps AniList data when TMDB sends malformed episode rows', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => url.includes('anilist') ? anime()
    : Response.json({ status: 'ok', episodes: [null, { number: 1, title: { invalid: true } }] })))
  const data = await fetchEpisodeMetadata(oshi)
  expect(data?.episodes).toHaveLength(13)
  expect(data?.tmdb).toBe(false)
})

it('loads by verified ID, merges real fields and distinguishes released and upcoming', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (url.includes('anilist')) {
      expect(JSON.parse(String(init?.body)).variables).toEqual({ id: 166531 })
      return anime()
    }
    return tmdb()
  }))
  const data = await fetchEpisodeMetadata(oshi)
  expect(data?.total).toBe(13)
  expect(data?.episodes[0]).toMatchObject({ title: 'Fixture first episode', duration: '24:00', release: 'released' })
  expect(data?.episodes[2]).toMatchObject({ title: '', duration: '', release: 'upcoming' })
  expect(resolvePlayback(oshi, data!.episodes[0].number).mode).toBe('trailer')
})

it('uses AniList on missing TMDB token and rejects incorrect AniList identity', async () => {
  const request = vi.fn(async (url: string) => url.includes('anilist') ? anime() : Response.json({ status: 'unconfigured' }))
  vi.stubGlobal('fetch', request)
  expect((await fetchEpisodeMetadata(oshi))?.episodes).toHaveLength(13)
  request.mockImplementation(async url => url.includes('anilist') ? anime(1, 2) : Response.json({ status: 'empty' }))
  expect(await fetchEpisodeMetadata(oshi)).toBeNull()
})

it('keeps verified Gundam playback episodes when TMDB returns a partial season', async () => {
  const gundam = item('gundam-unicorn-re0096')
  vi.stubGlobal('fetch', vi.fn(async (url: string) => url.includes('anilist')
    ? new Response(null, { status: 503 })
    : Response.json({ status: 'ok', episodes: [{ number: 1, overview: 'Publisher metadata' }] })))
  const data = await fetchEpisodeMetadata(gundam)
  expect(data?.episodes).toMatchObject([
    { number: 1, title: 'Departure 0096', overview: 'Publisher metadata', release: 'released' },
    { number: 2, title: 'First Blood', duration: '24:20', release: 'released' },
  ])
})

it('stops loading on timeout or 429 and returns catalog fallback', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (url.includes('anilist')) throw new DOMException('timed out', 'TimeoutError')
    return new Response(null, { status: 429 })
  }))
  const { result } = renderHook(() => useEpisodeMetadata(oshi))
  await waitFor(() => expect(result.current.loading).toBe(false))
  expect(result.current.episodes).toBe(oshi.episodes)
  expect(result.current.fallback).toBe(true)
})

it('does not apply a late response to a different anime or overwrite Morevna', async () => {
  let release!: (value: Response) => void
  const delayed = new Promise<Response>(resolve => { release = resolve })
  const request = vi.fn(async (url: string) => url.includes('anilist') ? delayed : tmdb())
  vi.stubGlobal('fetch', request)
  const morevna = item('morevna-demo')
  const { result, rerender } = renderHook(({ media }) => useEpisodeMetadata(media), { initialProps: { media: oshi } })
  rerender({ media: morevna })
  await act(async () => { release(anime()); await delayed })
  expect(result.current.episodes).toBe(morevna.episodes)
  expect(result.current.loading).toBe(false)
  expect(await fetchEpisodeMetadata(morevna)).toBeNull()
  expect(request).toHaveBeenCalledTimes(2)
})

it('uses a movie response separately and keeps pending arcs on catalog fallback', async () => {
  const request = vi.fn(async () => Response.json({ status: 'ok', movie: { title: 'Movie fixture' } }))
  vi.stubGlobal('fetch', request)
  expect(await fetchEpisodeMetadata(item('chainsaw-man-reze'))).toMatchObject({ episodes: [], movie: { title: 'Movie fixture' } })
  expect(await fetchEpisodeMetadata(item('attack-on-titan-final'))).toBeNull()
  expect(await fetchEpisodeMetadata(item('kaiju-no-8'))).toBeNull()
  expect(request).toHaveBeenCalledTimes(1)
})
