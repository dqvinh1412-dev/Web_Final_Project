import { type ReactNode, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { BrowseCatalogPage } from './pages/BrowseCatalogPage'
import { CommunityPage } from './pages/CommunityPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { LandingPage } from './pages/LandingPage'
import { LeaderboardPage } from './pages/LeaderboardPage'
import { LoginPage } from './pages/LoginPage'
import { MangaHubPage } from './pages/MangaHubPage'
import { OAuthCallbackPage, SessionHydratingScreen } from './pages/OAuthCallbackPage'
import { ProtectedHomePage } from './pages/ProtectedHomePage'
import { ReadMangaPage } from './pages/ReadMangaPage'
import { RegisterPage } from './pages/RegisterPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { SchedulePage } from './pages/SchedulePage'
import { SettingsPage } from './pages/SettingsPage'
import { TitleDetailPage } from './pages/TitleDetailPage'
import { TorrentsPage } from './pages/TorrentsPage'
import { UserProfilePage } from './pages/UserProfilePage'
import { WatchAnimePage } from './pages/WatchAnimePage'
import { WatchPartyPage } from './pages/WatchPartyPage'
import { useAuthStore } from './store/authStore'

function ProtectedRoute({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const accessToken = useAuthStore((s) => s.accessToken)
  const isHydrating = useAuthStore((s) => s.isHydrating)
  const hydrateSession = useAuthStore((s) => s.hydrateSession)

  useEffect(() => {
    if (accessToken && !isAuthenticated) {
      void hydrateSession()
    }
  }, [accessToken, hydrateSession, isAuthenticated])

  if (isHydrating || (accessToken && !isAuthenticated)) {
    return <SessionHydratingScreen />
  }

  if (!isAuthenticated || !accessToken) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

function GuestRoute({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const accessToken = useAuthStore((s) => s.accessToken)

  if (isAuthenticated && accessToken) {
    return <Navigate to="/home" replace />
  }

  return <>{children}</>
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public YumeZone Opening Landing Page */}
      <Route path="/" element={<LandingPage />} />

      {/* Protected YumeZone Platform Surfaces */}
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <ProtectedHomePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/browse"
        element={
          <ProtectedRoute>
            <BrowseCatalogPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/title/:id"
        element={
          <ProtectedRoute>
            <TitleDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/watch/:id"
        element={
          <ProtectedRoute>
            <WatchAnimePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/read/:id"
        element={
          <ProtectedRoute>
            <ReadMangaPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <UserProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manga"
        element={
          <ProtectedRoute>
            <MangaHubPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/schedule"
        element={
          <ProtectedRoute>
            <SchedulePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/party"
        element={
          <ProtectedRoute>
            <WatchPartyPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/community"
        element={
          <ProtectedRoute>
            <CommunityPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/leaderboard"
        element={
          <ProtectedRoute>
            <LeaderboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/torrents"
        element={
          <ProtectedRoute>
            <TorrentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />

      {/* Authentication Routes */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/auth/callback" element={<OAuthCallbackPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
