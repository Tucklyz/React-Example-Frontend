export type ApiOk<T> = { success: true; data: T }
export type ApiFail = {
  success: false
  error: {
    message: string
    detail: string
  }
}
export type ApiEnvelope<T> = ApiOk<T> | ApiFail

export type User = {
  id: number
  name: string
  email: string
  created_at: string
  updated_at: string
}

export type AuthResponse = {
  token: string
  user: User
}

export type RegisterRequest = {
  name: string
  email: string
  password: string
}

export type LoginRequest = {
  email: string
  password: string
}

export type UpdateUserRequest = {
  name?: string
  email?: string
  password?: string
}

export class ApiRequestError extends Error {
  readonly status: number
  readonly detail?: string

  constructor(message: string, status: number, detail?: string) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
    this.detail = detail
  }
}

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? ''

function joinUrl(base: string, path: string) {
  if (!base) return path
  const trimmedBase = base.endsWith('/') ? base.slice(0, -1) : base
  const trimmedPath = path.startsWith('/') ? path : `/${path}`
  return `${trimmedBase}${trimmedPath}`
}

async function readJsonSafely(res: Response): Promise<unknown> {
  const contentType = res.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) return null
  return (await res.json()) as unknown
}

async function request(
  path: string,
  options: RequestInit & { token?: string },
): Promise<void>
async function request<T>(
  path: string,
  options: RequestInit & { token?: string },
): Promise<T>
async function request<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T | void> {
  const url = joinUrl(API_BASE, path)

  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`)
  }

  const res = await fetch(url, {
    ...options,
    headers,
  })

  if (res.status === 204) {
    return
  }

  const payloadRaw = await readJsonSafely(res)
  const payload = (payloadRaw ?? undefined) as ApiEnvelope<T> | undefined

  if (!res.ok) {
    if (payload && 'success' in payload && payload.success === false) {
      throw new ApiRequestError(payload.error.message, res.status, payload.error.detail)
    }
    const text = await res.text().catch(() => '')
    throw new ApiRequestError('Request failed', res.status, text || undefined)
  }

  if (!payload || !('success' in payload)) {
    throw new ApiRequestError('Invalid server response', res.status)
  }

  if (payload.success === false) {
    throw new ApiRequestError(payload.error.message, res.status, payload.error.detail)
  }

  return payload.data
}

export const api = {
  register: (body: RegisterRequest) =>
    request<AuthResponse>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: LoginRequest) =>
    request<AuthResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getProfile: (token: string) =>
    request<User>('/api/v1/users/profile', {
      method: 'GET',
      token,
    }),

  updateProfile: (token: string, body: UpdateUserRequest) =>
    request<User>('/api/v1/users/profile', {
      method: 'PUT',
      token,
      body: JSON.stringify(body),
    }),

  deleteProfile: (token: string) =>
    request<void>('/api/v1/users/profile', {
      method: 'DELETE',
      token,
    }),

  listUsers: (token: string) =>
    request<User[]>('/api/v1/users', {
      method: 'GET',
      token,
    }),
}
