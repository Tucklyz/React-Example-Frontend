import { useEffect, useMemo, useState, type ReactNode } from 'react'
import './App.css'

import { ApiRequestError, api, type User } from './api'
import {
  clearAuth,
  loadAuth,
  saveAuth,
  saveAuthState,
  type AuthState,
} from './authStorage'

import { Alert } from './components/Alert'
import { AuthPage } from './pages/auth/AuthPage'
import { ProfilePage } from './pages/profile/ProfilePage'
import { UsersPage } from './pages/users/UsersPage'

type View = 'login' | 'register' | 'profile' | 'users'

function App() {
  const [auth, setAuth] = useState<AuthState | null>(() => loadAuth())
  const [view, setView] = useState<View>(() => (loadAuth() ? 'profile' : 'login'))
  const [banner, setBanner] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  )

  const token = auth?.token

  const apiBaseLabel =
    ((import.meta.env.VITE_API_URL as string | undefined) || '').trim() || '/api (proxy)'

  const nav = useMemo(() => {
    if (!auth) {
      return [
        { key: 'login' as const, label: 'Login' },
        { key: 'register' as const, label: 'Register' },
      ]
    }
    return [
      { key: 'profile' as const, label: 'Profile' },
      { key: 'users' as const, label: 'Users' },
    ]
  }, [auth])

  useEffect(() => {
    if (!token) return

    let cancelled = false
    api
      .getProfile(token)
      .then((user) => {
        if (cancelled) return
        setAuth((prev) => {
          if (prev?.token !== token) return prev
          const next: AuthState = { token, user }
          saveAuthState(next)
          return next
        })
      })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ApiRequestError && err.status === 401) {
          clearAuth()
          setAuth(null)
          setView('login')
          setBanner({ kind: 'error', text: 'Session expired. Please login again.' })
        }
      })
    return () => {
      cancelled = true
    }
  }, [token])

  function onAuthSuccess(next: { token: string; user: User }) {
    saveAuth(next)
    setAuth(next)
    setView('profile')
    setBanner({ kind: 'success', text: 'Signed in successfully' })
  }

  function logout() {
    clearAuth()
    setAuth(null)
    setView('login')
    setBanner({ kind: 'success', text: 'Logged out' })
  }

  function updateUser(user: User) {
    if (!auth) return
    const next: AuthState = { token: auth.token, user }
    setAuth(next)
    saveAuthState(next)
  }

  let body: ReactNode
  if (auth === null) {
    body =
      view === 'register' ? (
        <AuthPage mode="register" onSuccess={onAuthSuccess} />
      ) : (
        <AuthPage mode="login" onSuccess={onAuthSuccess} />
      )
  } else if (view === 'users') {
    body = <UsersPage token={auth.token} />
  } else {
    const profileKey = `${auth.user.id}-${auth.user.name}-${auth.user.email}-${auth.user.updated_at}`
    body = (
      <ProfilePage
        key={profileKey}
        auth={auth}
        onUpdateUser={updateUser}
        onDeleted={() => {
          clearAuth()
          setAuth(null)
          setView('register')
          setBanner({ kind: 'success', text: 'Account deleted' })
        }}
      />
    )
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-title">SA Example</div>
          <div className="brand-subtitle">React frontend connected to Go (Gin) API</div>
        </div>

        <nav className="nav">
          {nav.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`nav-item ${view === item.key ? 'active' : ''}`}
              onClick={() => setView(item.key)}
            >
              {item.label}
            </button>
          ))}
          {auth ? (
            <button type="button" className="nav-item" onClick={logout}>
              Logout
            </button>
          ) : null}
        </nav>
      </header>

      <main className="content">
        {banner ? (
          <button type="button" className="banner" onClick={() => setBanner(null)}>
            <Alert
              kind={banner.kind}
              title={banner.kind === 'error' ? 'Notice' : 'Done'}
              detail={banner.text}
            />
          </button>
        ) : null}

        {body}

        <footer className="footer">
          <div className="footer-left">
            API base: <span className="mono">{apiBaseLabel}</span>
          </div>
          <div className="footer-right">
            {auth ? (
              <span>
                Signed in as <span className="mono">{auth.user.email}</span>
              </span>
            ) : (
              <span>Not signed in</span>
            )}
          </div>
        </footer>
      </main>
    </div>
  )
}

export default App
