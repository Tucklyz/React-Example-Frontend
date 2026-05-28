import type { AuthResponse, User } from './api'

export type AuthState = {
  token: string
  user: User
}

const STORAGE_KEY = 'sa_example_auth'

export function loadAuth(): AuthState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as unknown

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !('token' in parsed) ||
      !('user' in parsed)
    ) {
      return null
    }

    const token = (parsed as { token?: unknown }).token
    const user = (parsed as { user?: unknown }).user

    if (typeof token !== 'string' || !user || typeof user !== 'object') return null

    const maybeUser = user as Partial<User>
    if (
      typeof maybeUser.id !== 'number' ||
      typeof maybeUser.name !== 'string' ||
      typeof maybeUser.email !== 'string'
    ) {
      return null
    }

    return { token, user: maybeUser as User }
  } catch {
    return null
  }
}

export function saveAuth(auth: AuthResponse) {
  const state: AuthState = { token: auth.token, user: auth.user }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function saveAuthState(state: AuthState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function clearAuth() {
  localStorage.removeItem(STORAGE_KEY)
}
