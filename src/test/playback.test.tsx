import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { PlaybackPlayer } from '../components/media/PlaybackPlayer'
import { CATALOG_ITEMS } from '../services/catalogData'
import { nextFullUnit, resolvePlayback, trailers } from '../services/playback'
import { loadYouTube, type YouTubePlayer } from '../services/youtubePlayer'
import { useCatalogStore } from '../store/catalogStore'
import { vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../App'
import { useAuthStore } from '../store/authStore'

vi.mock('../services/youtubePlayer', () => ({ loadYouTube: vi.fn() }))
const demo = CATALOG_ITEMS.find(item => item.id === 'morevna-demo')!
const modern = CATALOG_ITEMS[0]
type Options = ConstructorParameters<Awaited<ReturnType<typeof loadYouTube>>['Player']>[1]
let sessions: Options[]
let player: YouTubePlayer
beforeEach(() => {
  sessions = []
  player = { destroy: vi.fn(), getCurrentTime: () => 30, getDuration: () => 120,
    getIframe: () => document.createElement('iframe') }
  vi.mocked(loadYouTube).mockResolvedValue({ Player: class {
    constructor(_element: HTMLElement, options: Options) { sessions.push(options); return player }
  } as unknown as Awaited<ReturnType<typeof loadYouTube>>['Player'] })
  useCatalogStore.setState({ continueWatching: [] })
})
const history = () => useCatalogStore.getState().continueWatching
const ytEvent = (session: Options, data: number) => act(() => session.events.onStateChange({ data, target: player }))

it.each([[3, 'PqEY8hsCNcs'], [5, '3dVamedBYq8']] as const)('plays the correct work at slot %i and switches back to native', async (unit, id) => {
  const view = render(<PlaybackPlayer item={demo} unit={1} />)
  expect(view.container.querySelector('video')?.src).toContain('demo-20121110')
  view.rerender(<PlaybackPlayer item={demo} unit={unit} />)
  await waitFor(() => expect(sessions[0]?.videoId).toBe(id))
  expect(view.container.querySelector('video')).toBeNull()
  view.rerender(<PlaybackPlayer item={demo} unit={4} />)
  expect(view.container.querySelector('video')?.src).toContain('Potion')
  expect(player.destroy).toHaveBeenCalled()
})
it('saves measured full progress and resumes only the same unit', () => {
  const view = render(<PlaybackPlayer item={demo} unit={1} />)
  const video = view.container.querySelector('video')!
  Object.defineProperty(video, 'duration', { value: 100 })
  video.currentTime = 17
  fireEvent.timeUpdate(video)
  expect(history()).toEqual([])
  fireEvent.playing(video)
  fireEvent.timeUpdate(video)
  expect(history()[0]).toMatchObject({ unitNumber: 1, progress: 17, positionSeconds: 17 })
  video.currentTime = 19
  fireEvent.pause(video)
  view.rerender(<PlaybackPlayer item={demo} unit={4} />)
  expect(view.container.querySelector('video')?.currentTime).toBe(0)
  view.rerender(<PlaybackPlayer item={demo} unit={1} />)
  const first = view.container.querySelector('video')!
  Object.defineProperty(first, 'duration', { value: 100 })
  fireEvent.loadedMetadata(first)
  expect(first.currentTime).toBe(19)
})
it('ignores callbacks from a previous YouTube player', async () => {
  const done = vi.fn()
  const view = render(<PlaybackPlayer item={demo} unit={3} onFullEnded={done} />)
  await waitFor(() => expect(sessions).toHaveLength(1))
  ytEvent(sessions[0], 1)
  ytEvent(sessions[0], 2)
  expect(history()[0]).toMatchObject({ unitNumber: 3, progress: 25 })
  view.rerender(<PlaybackPlayer item={demo} unit={5} onFullEnded={done} />)
  ytEvent(sessions[0], 1)
  ytEvent(sessions[0], 0)
  expect(done).not.toHaveBeenCalled()
  expect(history()[0].unitNumber).toBe(3)
})
it('preserves history and skips auto-next when a trailer ends', async () => {
  const done = vi.fn()
  render(<PlaybackPlayer item={modern} unit={1} onFullEnded={done} />)
  await waitFor(() => expect(sessions).toHaveLength(1))
  ytEvent(sessions[0], 1)
  ytEvent(sessions[0], 0)
  expect(history()).toEqual([])
  expect(done).not.toHaveBeenCalled()
})
it('offers the exact video on embed errors', async () => {
  render(<PlaybackPlayer item={demo} unit={5} />)
  await waitFor(() => expect(sessions).toHaveLength(1))
  act(() => sessions[0].events.onError({ data: 150 }))
  expect(screen.getByRole('status')).toHaveTextContent('restricts embedding')
  expect(screen.getByRole('link')).toHaveAttribute('href','https://www.youtube.com/watch?v=3dVamedBYq8')
})
it('advances only between full works', () => {
  expect(nextFullUnit(demo, 2, 3)).toBe(3)
  expect(nextFullUnit(demo, 5, 6)).toBeUndefined()
  expect(nextFullUnit(modern, 1, 2)).toBeUndefined()
  expect(resolvePlayback(demo, 999).mode).toBe('unavailable')
  expect(Object.keys(trailers)).toHaveLength(16)
  const aniOne = CATALOG_ITEMS.find(item => item.id === 'laid-off-cheat-mage')!
  expect(resolvePlayback(aniOne, 3)).toEqual({ mode: 'full', transport: 'youtube',
    value: 'NRs4DdeEDFQ', link: 'https://www.youtube.com/watch?v=NRs4DdeEDFQ' })
  expect(resolvePlayback(aniOne, 2).value).toBe('QvEMJRF4ZHk')
  expect(resolvePlayback(aniOne, 10).mode).toBe('unavailable')
  expect(nextFullUnit(aniOne, 3, 4)).toBe(4)
  expect(nextFullUnit(aniOne, 9, 10)).toBeUndefined()
  const gundam = CATALOG_ITEMS.find(item => item.id === 'gundam-unicorn-re0096')!
  expect(resolvePlayback(gundam, 1).value).toBe('9isbRbLD2GE')
  expect(resolvePlayback(gundam, 2).value).toBe('oLt-HsDa4yc')
  expect(resolvePlayback(gundam, 3).mode).toBe('unavailable')
})

it('uses player duration over the catalog, scopes it to the active episode and recovers after a player error', async () => {
  useAuthStore.setState({ isAuthenticated: true, isHydrating: false, accessToken: 'qa',
    user: { id: 'qa', fullName: 'Local QA', email: 'qa@example.test', provider: 'credentials' } })
  render(<MemoryRouter initialEntries={['/watch/laid-off-cheat-mage?unit=1']}><AppRoutes /></MemoryRouter>)
  expect(screen.getByText('Listed duration: 24:01')).toBeInTheDocument()
  await waitFor(() => expect(sessions).toHaveLength(1))
  ytEvent(sessions[0], 1)
  expect(screen.getByText('Duration: 2:00')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Next Episode' }))
  await waitFor(() => expect(sessions).toHaveLength(2))
  ytEvent(sessions[0], 1)
  expect(screen.getByText('Listed duration: 24:01')).toBeInTheDocument()
  ytEvent(sessions[1], 1)
  expect(screen.getByText('Duration: 2:00')).toBeInTheDocument()
  act(() => sessions[1].events.onError({ data: 150 }))
  expect(screen.getByText('Listed duration: 24:01')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Open official source' })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=QvEMJRF4ZHk')
})

it('auto-advances in Watch Room after a full work ends', async () => {
  useCatalogStore.setState({ autoNextDefault: true })
  useAuthStore.setState({ isAuthenticated: true, isHydrating: false, accessToken: 'qa',
    user: { id: 'qa', fullName: 'Local QA', email: 'qa@example.test', provider: 'credentials' } })
  const view = render(<MemoryRouter initialEntries={['/watch/morevna-demo?unit=1']}><AppRoutes /></MemoryRouter>)
  const video = view.container.querySelector('video')!
  Object.defineProperty(video, 'duration', { value: 100 })
  video.currentTime = 100
  fireEvent.playing(video)
  fireEvent.ended(video)
  await waitFor(() => expect(sessions.at(-1)?.videoId).toBe('ecVv2IB7f5k'))
  expect(history()[0]).toMatchObject({ unitNumber: 1, progress: 100 })
})

it.each(['/home', '/watch/solo-leveling-s2', '/party'])('uses the same verified Solo Leveling trailer at %s', async path => {
  useAuthStore.setState({ isAuthenticated: true, isHydrating: false, accessToken: 'qa',
    user: { id: 'qa', fullName: 'Local QA', email: 'qa@example.test', provider: 'credentials' } })
  const view = render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)
  if (path === '/home') fireEvent.click(screen.getAllByRole('button', { name: /watch trailer/i })[0])
  await waitFor(() => expect(sessions.at(-1)?.videoId).toBe(trailers['solo-leveling-s2']))
  expect(view.container.querySelector('video')).toBeNull()
  expect(history()).toEqual([])
})
