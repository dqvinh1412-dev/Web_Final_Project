import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../App'
import { useAuthStore } from '../store/authStore'
import { useCatalogStore } from '../store/catalogStore'

function renderWithAuthenticatedRoute(initialEntry = '/') {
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
    <MemoryRouter initialEntries={[initialEntry]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

describe('Anime Sub — Platform Experience Suite (SPEC-platform-experience CAP-1..CAP-7)', () => {
  beforeEach(() => {
    localStorage.clear()
    useCatalogStore.getState().resetCatalogState()
  })

  it('CAP-3 & CAP-4: filters Weekly Simulcast Schedule by weekday tabs (Mon..Sun) and triggers Random Pick navigation', async () => {
    const user = userEvent.setup()
    renderWithAuthenticatedRoute('/home')

    const scheduleSection = screen.getByRole('region', {
      name: /weekly simulcast schedule/i,
    })

    const sunTab = within(scheduleSection).getByRole('button', { name: /^Sun$/i })
    await user.click(sunTab)
    expect(sunTab).toHaveAttribute('aria-pressed', 'true')
    expect(
      within(scheduleSection).getByText(/Kagurabachi: Enchanted Blade/i),
    ).toBeInTheDocument()

    const randomBtn = screen.getByRole('button', { name: /random pick/i })
    await user.click(randomBtn)

    expect(
      await screen.findByRole('link', { name: /back to home hub/i }),
    ).toBeInTheDocument()
  })

  it('CAP-1 & CAP-5 & CAP-6: operates Dedicated Anime Watch Room (/watch/:id), switches server/audio/Lights-Off, posts a Spoiler-masked comment, and navigates via Related Recommendations', async () => {
    const user = userEvent.setup()
    renderWithAuthenticatedRoute('/watch/solo-leveling-s2')

    expect(
      screen.getByRole('heading', { name: /Solo Leveling: Arise from the Shadow/i }),
    ).toBeInTheDocument()

    const lightsOffBtn = screen.getByRole('button', { name: /lights off/i })
    await user.click(lightsOffBtn)
    expect(lightsOffBtn).toHaveAttribute('aria-pressed', 'true')

    const vidStreamBtn = screen.getByRole('button', { name: /VidStream/i })
    await user.click(vidStreamBtn)
    expect(vidStreamBtn).toHaveAttribute('aria-pressed', 'true')

    const ep15SidebarBtn = screen.getByRole('button', {
      name: /Ep 15 · Exchange across the Gate/i,
    })
    await user.click(ep15SidebarBtn)
    expect(screen.getByRole('heading', { name: /Episode 15: Exchange across the Gate/i })).toBeInTheDocument()
    expect(screen.getByText('Official Trailer')).toBeInTheDocument()
    expect(useCatalogStore.getState().continueWatching.find(row => row.mediaId === 'solo-leveling-s2')?.unitNumber).toBe(14)

    const commentInput = screen.getByLabelText(/add a comment or review/i)
    await user.type(commentInput, 'Shadow Monarch Beru awakening is legendary!')
    const spoilerCheckbox = screen.getByLabelText(/contains spoiler/i)
    await user.click(spoilerCheckbox)
    await user.click(screen.getByRole('button', { name: /post comment/i }))

    const spoilerRevealBtn = screen.getByRole('button', {
      name: /spoiler warning — click to reveal/i,
    })
    expect(spoilerRevealBtn).toBeInTheDocument()
    await user.click(spoilerRevealBtn)
    expect(
      screen.getByText(/Shadow Monarch Beru awakening is legendary!/i),
    ).toBeInTheDocument()

    const relatedSection = screen.getByRole('region', {
      name: /related & recommended/i,
    })
    const relatedLinks = within(relatedSection).getAllByRole('link', {
      name: /open/i,
    })
    expect(relatedLinks.length).toBeGreaterThan(0)
  })

  it('CAP-2: operates Dedicated Manga & Webtoon Reader Room (/read/:id) with Vertical Webtoon vs Single Page mode and Zoom controls', async () => {
    const user = userEvent.setup()
    renderWithAuthenticatedRoute('/read/omniscient-reader')

    expect(
      screen.getByRole('heading', { name: /Omniscient Reader’s Viewpoint/i }),
    ).toBeInTheDocument()

    const singlePageBtn = screen.getByRole('button', { name: /single page/i })
    await user.click(singlePageBtn)
    expect(singlePageBtn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/Page 1 of/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /next page/i }))
    expect(screen.getByText(/Page 2 of/i)).toBeInTheDocument()

    const zoom125Btn = screen.getByRole('button', { name: /125%/i })
    await user.click(zoom125Btn)
    expect(zoom125Btn).toHaveAttribute('aria-pressed', 'true')
  })

  it('CAP-7: manages Multi-Status Watchlist categories and executes simulated AniList & MyAnimeList sync on /profile', async () => {
    const user = userEvent.setup()
    renderWithAuthenticatedRoute('/profile')

    expect(
      screen.getByRole('heading', { name: /Minh Nguyen/i }),
    ).toBeInTheDocument()

    const statusSelect = screen.getByLabelText(
      /Watchlist status for Solo Leveling: Arise from the Shadow/i,
    )
    await user.selectOptions(statusSelect, 'completed')

    const completedTab = screen.getByRole('button', { name: /^Completed/i })
    await user.click(completedTab)
    expect(
      screen.getByRole('heading', { name: /Solo Leveling: Arise from the Shadow/i }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /sync anilist/i }))
    expect(
      await screen.findByText(/synced with anilist/i),
    ).toBeInTheDocument()
  })
})
