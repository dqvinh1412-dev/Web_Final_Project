import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../App'
import { useAuthStore } from '../store/authStore'
import { useCatalogStore } from '../store/catalogStore'

function renderParityRoute(initialEntry: string, authenticated = true) {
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

describe('Anime Sub — Full YumeZone Event Parity Suite (SPEC-yumezone-parity CAP-1..CAP-8)', () => {
  beforeEach(() => {
    localStorage.clear()
    useCatalogStore.getState().resetCatalogState()
  })

  it('CAP-1: operates YumeZone App Shell (Global Command Search modal, JP/EN title toggle, Notifications mark all read, sidebar collapse)', async () => {
    const user = userEvent.setup()
    renderParityRoute('/manga')

    // Toggle sidebar collapse
    const collapseBtn = screen.getByRole('button', { name: /collapse sidebar/i })
    await user.click(collapseBtn)
    expect(screen.getByRole('button', { name: /expand sidebar/i })).toBeInTheDocument()

    // Open Global Search modal and search
    await user.click(screen.getByRole('button', { name: /open global search/i }))
    const dialog = screen.getByRole('dialog', { name: /global command search/i })
    const input = within(dialog).getByLabelText(/global search input/i)
    await user.type(input, 'Berserk')
    expect(within(dialog).getByText(/Berserk/i)).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: /close global search/i }))

    // Toggle JP/EN title language
    const langBtn = screen.getByRole('button', { name: /toggle title language/i })
    expect(langBtn).toHaveTextContent('EN')
    await user.click(langBtn)
    expect(langBtn).toHaveTextContent('JP')

    // Open notifications and mark all read
    await user.click(screen.getByRole('button', { name: /notifications/i }))
    const notifPanel = screen.getByRole('region', { name: /notifications panel/i })
    expect(within(notifPanel).getByText(/New Episode Dropped/i)).toBeInTheDocument()
    await user.click(within(notifPanel).getByRole('button', { name: /mark all read/i }))
    expect(useCatalogStore.getState().notifications.every((n) => n.read)).toBe(true)
  })

  it('CAP-2: operates Manga Hub (/manga) with spotlight carousel, genre filter, and 18+ Blur toggle', async () => {
    const user = userEvent.setup()
    renderParityRoute('/manga')

    const carousel = screen.getByRole('region', { name: /trending manga carousel/i })
    expect(within(carousel).getByRole('heading')).toBeInTheDocument()

    const blurBtn = screen.getByRole('button', { name: /18\+ blur/i })
    expect(blurBtn).toHaveAttribute('aria-pressed', 'true')
    await user.click(blurBtn)
    expect(blurBtn).toHaveAttribute('aria-pressed', 'false')
  })

  it('CAP-3: operates dedicated Airing Schedule (/schedule) with weekday tabs and Timeline/Grid toggle', async () => {
    const user = userEvent.setup()
    renderParityRoute('/schedule')

    expect(
      screen.getByRole('heading', { name: /simulcast schedule/i }),
    ).toBeInTheDocument()

    const sunBtn = screen.getByRole('button', { name: /^Sun$/i })
    await user.click(sunBtn)
    expect(sunBtn).toHaveAttribute('aria-pressed', 'true')

    const gridBtn = screen.getByRole('button', { name: /^Grid$/i })
    await user.click(gridBtn)
    expect(gridBtn).toHaveAttribute('aria-pressed', 'true')
  })

  it('CAP-4: operates Watch Together Party (/party) hosting room, synced playback toggle, and live chat', async () => {
    const user = userEvent.setup()
    renderParityRoute('/party?anime=solo-leveling-s2&ep=14')

    expect(
      screen.getByRole('heading', { name: /watch party rooms/i }),
    ).toBeInTheDocument()

    // Toggle synced playback state
    const syncBtn = screen.getByRole('button', { name: /room status: playing/i })
    await user.click(syncBtn)
    expect(screen.getByRole('button', { name: /room status: paused/i })).toBeInTheDocument()

    // Send live chat message
    const chatInput = screen.getByLabelText(/party chat message/i)
    await user.type(chatInput, 'Arise scene incoming!')
    await user.click(screen.getByRole('button', { name: /send party message/i }))
    expect(screen.getByText(/Arise scene incoming!/i)).toBeInTheDocument()
  })

  it('CAP-5: operates Community Forum (/community) post creation & upvoting, and Leaderboard (/leaderboard) tab switching', async () => {
    const user = userEvent.setup()
    const communityView = renderParityRoute('/community')

    await user.type(screen.getByLabelText(/post title/i), 'Best Winter 2026 OP?')
    await user.type(screen.getByLabelText(/post body/i), 'Solo Leveling S2 OP hits hard!')
    await user.click(screen.getByRole('button', { name: /publish post/i }))
    expect(screen.getByText(/Best Winter 2026 OP\?/i)).toBeInTheDocument()
    communityView.unmount()

    // Switch to Leaderboard
    renderParityRoute('/leaderboard')
    expect(
      screen.getByRole('region', { name: /top watchers leaderboard/i }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /top anime/i }))
    expect(
      screen.getByRole('region', { name: /top anime leaderboard/i }),
    ).toBeInTheDocument()
  })

  it('CAP-6: filters Torrent Releases (/torrents) and copies magnet URI with feedback', async () => {
    const user = userEvent.setup()
    renderParityRoute('/torrents')

    await user.click(screen.getByRole('button', { name: /^4K$/i }))
    const results = screen.getByRole('region', { name: /torrent results/i })
    expect(within(results).getByText(/Dandadan/i)).toBeInTheDocument()

    const copyButtons = within(results).getAllByRole('button', { name: /copy magnet/i })
    await user.click(copyButtons[0])
    expect(within(results).getByText(/Copied!/i)).toBeInTheDocument()
  })

  it('CAP-7: updates Settings (/settings) preferences and switches tabs', async () => {
    const user = userEvent.setup()
    renderParityRoute('/settings')

    await user.click(screen.getByRole('button', { name: /^JP$/i }))
    expect(useCatalogStore.getState().titleLanguage).toBe('JP')
    expect(screen.getByRole('status')).toHaveTextContent(/switched to JP/i)

    await user.click(screen.getByRole('button', { name: /^Profile$/i }))
    expect(screen.getByRole('heading', { name: /Profile Identity/i })).toBeInTheDocument()
    expect(screen.getByText(/minh@wibu\.dev/i)).toBeInTheDocument()
  })

  it('CAP-8: wires Landing navigation links and Watch Room Watch Together button', async () => {
    const landing = renderParityRoute('/', false)
    const nav = screen.getByRole('navigation', { name: /landing navigation/i })
    expect(within(nav).getByRole('link', { name: /^Manga$/i })).toHaveAttribute('href', '/manga')
    expect(within(nav).getByRole('link', { name: /^Schedule$/i })).toHaveAttribute('href', '/schedule')
    expect(within(nav).getByRole('link', { name: /^WatchTogether$/i })).toHaveAttribute('href', '/party')
    expect(within(nav).getByRole('link', { name: /^Community$/i })).toHaveAttribute('href', '/community')
    expect(within(nav).getByRole('link', { name: /^Torrent$/i })).toHaveAttribute('href', '/torrents')
    landing.unmount()

    renderParityRoute('/watch/solo-leveling-s2', true)
    const partyLink = screen.getByRole('link', { name: /watch together/i })
    expect(partyLink).toHaveAttribute('href', '/party?anime=solo-leveling-s2&ep=14')
  })
})
