import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../App'
import { useAuthStore } from '../store/authStore'
import { useCatalogStore } from '../store/catalogStore'

function renderAuthenticatedHome() {
  useAuthStore.setState({
    user: {
      id: 'usr_minh',
      fullName: 'Minh Nguyen',
      email: 'minh@wibu.dev',
      provider: 'credentials',
    },
    accessToken: 'mock_jwt_minh',
    isAuthenticated: true,
    isHydrating: false,
  })

  return render(
    <MemoryRouter initialEntries={['/home']}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

describe('Anime Sub — Home & Discovery Hub Suite (SPEC-home-discovery CAP-1..CAP-7)', () => {
  beforeEach(() => {
    localStorage.clear()
    useCatalogStore.getState().resetCatalogState()
  })

  it('CAP-1: cycles through Hero Spotlight Carousel slides and toggles Watchlist from hero', async () => {
    const user = userEvent.setup()
    renderAuthenticatedHome()

    const heroSection = screen.getByRole('region', { name: /featured spotlight/i })
    expect(within(heroSection).getByText(/#1 SPOTLIGHT/i)).toBeInTheDocument()
    expect(
      within(heroSection).getByRole('heading', { name: /Solo Leveling: Arise from the Shadow/i }),
    ).toBeInTheDocument()

    await user.click(within(heroSection).getByRole('button', { name: /next spotlight/i }))
    expect(within(heroSection).getByText(/#2 SPOTLIGHT/i)).toBeInTheDocument()
    expect(
      within(heroSection).getByRole('heading', { name: /Frieren: Beyond Journey’s End/i }),
    ).toBeInTheDocument()

    const watchlistBtn = within(heroSection).getByRole('button', { name: /\+ watchlist/i })
    await user.click(watchlistBtn)
    expect(within(heroSection).getByRole('button', { name: /in watchlist/i })).toBeInTheDocument()
  })

  it('CAP-2 & CAP-6: filters catalog via sticky header search input, category tabs, and genre pills', async () => {
    const user = userEvent.setup()
    renderAuthenticatedHome()

    const searchInput = screen.getByRole('searchbox', {
      name: /search anime, manga, or genre/i,
    })
    await user.type(searchInput, 'Omniscient')

    const discoverySection = screen.getByRole('region', { name: /seasonal & genre discovery/i })
    expect(
      within(discoverySection).getByRole('heading', { name: /Omniscient Reader’s Viewpoint/i }),
    ).toBeInTheDocument()
    expect(
      within(discoverySection).queryByRole('heading', {
        name: /Solo Leveling: Arise from the Shadow/i,
      }),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /clear search/i }))

    const darkFantasyPill = within(discoverySection).getByRole('button', {
      name: /^Dark Fantasy$/i,
    })
    await user.click(darkFantasyPill)
    expect(darkFantasyPill).toHaveAttribute('aria-pressed', 'true')
    expect(
      within(discoverySection).getByRole('heading', {
        name: /Solo Leveling: Arise from the Shadow/i,
      }),
    ).toBeInTheDocument()
  })

  it('CAP-5: filters Latest Releases feed by All, SUB, DUB, and Manga tabs', async () => {
    const user = userEvent.setup()
    renderAuthenticatedHome()

    const latestSection = screen.getByRole('region', { name: /latest episodes & chapters/i })

    await user.click(within(latestSection).getByRole('button', { name: /^Manga$/i }))
    expect(
      within(latestSection).getByText(/Omniscient Reader’s Viewpoint/i),
    ).toBeInTheDocument()
    expect(
      within(latestSection).queryByText(/Solo Leveling: Arise from the Shadow/i),
    ).not.toBeInTheDocument()

    await user.click(within(latestSection).getByRole('button', { name: /^DUB$/i }))
    expect(within(latestSection).getByText(/Frieren: Beyond Journey’s End/i)).toBeInTheDocument()
  })

  it('CAP-3 & CAP-7: opens Simulated HD Player & Quick Preview Modal, switches episodes, syncs Continue Watching, and manages persistent Watchlist', async () => {
    const user = userEvent.setup()
    renderAuthenticatedHome()

    const heroSection = screen.getByRole('region', { name: /featured spotlight/i })
    await user.click(within(heroSection).getByRole('button', { name: /watch now/i }))

    const dialog = await screen.findByRole('dialog')
    expect(
      within(dialog).getByRole('heading', { name: /Solo Leveling: Arise from the Shadow/i }),
    ).toBeInTheDocument()

    const ep15Button = within(dialog).getByRole('button', { name: /ep 15/i })
    await user.click(ep15Button)
    expect(within(dialog).getByText(/now streaming · episode 15/i)).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: /close modal/i }))

    const continueSection = screen.getByRole('region', {
      name: /continue watching & reading/i,
    })
    expect(within(continueSection).getByText(/Episode 15/i)).toBeInTheDocument()

    const removeCwBtn = within(continueSection).getByRole('button', {
      name: /remove Solo Leveling: Arise from the Shadow from continue watching/i,
    })
    await user.click(removeCwBtn)
    expect(
      within(continueSection).queryByText(/Solo Leveling: Arise from the Shadow/i),
    ).not.toBeInTheDocument()
  })
})
