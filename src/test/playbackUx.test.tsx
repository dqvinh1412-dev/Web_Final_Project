import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../App'
import { useAuthStore } from '../store/authStore'

function open(path: string) {
  useAuthStore.setState({ isAuthenticated: true, isHydrating: false, accessToken: 'qa',
    user: { id: 'qa', fullName: 'Local QA', email: 'qa@example.test', provider: 'credentials' } })
  return render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)
}

it('makes Morevna discoverable on Home and distinguishes independent works in Watch Room', () => {
  open('/home')
  const section = screen.getByRole('region', { name: 'Open Anime' })
  fireEvent.click(within(section).getByRole('link', { name: /watch morevna/i }))
  expect(screen.getByRole('heading', { name: 'Collection Works' })).toBeInTheDocument()
  const deadline = screen.getByRole('button', { name: /The Deadline.*Independent work.*Full Episode/i })
  fireEvent.click(deadline)
  expect(screen.getByRole('link', { name: 'Watch Together' })).toHaveAttribute('href', '/party?anime=morevna-demo&ep=5')
  expect(screen.queryByRole('button', { name: /server|skip intro/i })).toBeNull()
})

it('filters by resolver availability on Browse', () => {
  open('/browse')
  const selector = screen.getByRole('combobox', { name: /playback availability/i })
  fireEvent.change(selector, { target: { value: 'full' } })
  expect(screen.getByText('Open Anime')).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: /DAN DA DAN/i })).toBeNull()
  fireEvent.change(selector, { target: { value: 'trailer' } })
  expect(screen.getByRole('heading', { name: /DAN DA DAN/i })).toBeInTheDocument()
  expect(screen.queryByText('Open Anime')).toBeNull()
})

it('uses trailer and external source labels for DAN DA DAN and Movie for Reze Arc', () => {
  const view = open('/watch/dandadan-overture?unit=12')
  expect(screen.getAllByText('Official Trailer').length).toBeGreaterThan(0)
  expect(screen.getByRole('link', { name: /external official source/i })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=cyxyZnqDwTk')
  expect(screen.queryByText('Full Episode')).toBeNull()
  view.unmount()
  open('/watch/chainsaw-man-reze')
  expect(screen.getByRole('heading', { name: 'Movie' })).toBeInTheDocument()
  expect(screen.queryByRole('searchbox', { name: /filter episodes/i })).toBeNull()
})

it('opens the first verified Ani-One episode and keeps an unverified episode unavailable', () => {
  const { unmount } = open('/title/laid-off-cheat-mage')
  expect(screen.getByText('Selected Episodes Available')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Watch Full Episode 1' })).toHaveAttribute('href', '/watch/laid-off-cheat-mage?unit=1')
  unmount()
  open('/watch/laid-off-cheat-mage?unit=10')
  expect(screen.getByText('Video unavailable.')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /auto-next/i })).toBeNull()
})
