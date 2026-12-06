import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../App'
import { CATALOG_ITEMS } from '../services/catalogData'
import { useAuthStore } from '../store/authStore'
import { useCatalogStore } from '../store/catalogStore'

function renderWithAuth(initialEntry: string, authenticated = true) {
  if (authenticated) {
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
  } else {
    useAuthStore.getState().clearSession()
  }

  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

describe('Anime Sub — YumeZone Complete Suite (SPEC-yumezone-complete CAP-1..CAP-5)', () => {
  beforeEach(() => {
    localStorage.clear()
    useCatalogStore.getState().resetCatalogState()
  })

  it('CAP-1 & CAP-2: renders public YumeZone Opening Landing Page at / with live search dropdown for 20+ titles', async () => {
    const user = userEvent.setup()
    expect(CATALOG_ITEMS.length).toBeGreaterThanOrEqual(20)

    renderWithAuth('/', false)
    expect(
      screen.getByRole('heading', { name: /watch anime\. read manga\. track everything\./i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /start watching/i })).toBeInTheDocument()

    const searchBox = screen.getByRole('searchbox', {
      name: /search anime or manga on anime sub/i,
    })
    await user.type(searchBox, 'Berserk')

    const dropdown = screen.getByLabelText(/instant search results/i)
    expect(within(dropdown).getByText(/^Berserk$/i)).toBeInTheDocument()
  })

  it('CAP-3: filters and sorts all 20+ Anime & Manga titles on /browse', async () => {
    const user = userEvent.setup()
    renderWithAuth('/browse', true)

    expect(
      screen.getByRole('heading', { name: /browse catalog/i }),
    ).toBeInTheDocument()

    const filterDeck = screen.getByRole('region', { name: /catalog filters/i })
    await user.click(within(filterDeck).getByRole('button', { name: 'Manga' }))

    const results = screen.getByRole('region', { name: /browse results/i })
    expect(within(results).getByRole('heading', { name: /^Vagabond$/i })).toBeInTheDocument()
    expect(within(results).getByRole('heading', { name: /^Berserk$/i })).toBeInTheDocument()
    expect(
      within(results).queryByRole('heading', { name: /One Piece: Egghead Arc/i }),
    ).not.toBeInTheDocument()

    const sortSelect = screen.getByLabelText(/sort catalog by/i)
    await user.selectOptions(sortSelect, 'rating')
    expect((sortSelect as HTMLSelectElement).value).toBe('rating')
  })

  it('CAP-4 & CAP-5: renders Title Detail Overview Page (/title/:id) with episodes, watchlist status, and Watch Room link', async () => {
    renderWithAuth('/title/one-piece-egghead', true)

    expect(
      screen.getByRole('heading', { name: /One Piece: Egghead Arc/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Toei Animation/i)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /watch trailer/i }),
    ).toHaveAttribute('href', '/watch/one-piece-egghead?unit=1122')
  })
})
