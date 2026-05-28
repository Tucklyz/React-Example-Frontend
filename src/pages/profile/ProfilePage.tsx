import { useState, type ReactNode } from 'react'

import { api, type UpdateUserRequest, type User } from '../../api'
import type { AuthState } from '../../authStorage'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { Field } from '../../components/Field'
import { errorToText, formatDate, isEmail } from '../../lib/format'

export type ProfilePageProps = Readonly<{
  auth: AuthState
  onUpdateUser: (user: User) => void
  onDeleted: () => void
}>

export function ProfilePage(props: ProfilePageProps) {
  const { auth, onUpdateUser, onDeleted } = props

  const [name, setName] = useState(auth.user.name)
  const [email, setEmail] = useState(auth.user.email)
  const [password, setPassword] = useState('')

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: { preventDefault: () => void }) {
    e.preventDefault()
    setSuccess(null)
    setError(null)

    const body: UpdateUserRequest = {}
    if (name.trim() && name.trim() !== auth.user.name) body.name = name.trim()
    if (email.trim() && email.trim() !== auth.user.email) {
      if (!isEmail(email.trim())) {
        setError('Please enter a valid email')
        return
      }
      body.email = email.trim()
    }
    if (password) {
      if (password.length < 8) {
        setError('Password must be at least 8 characters')
        return
      }
      body.password = password
    }

    if (Object.keys(body).length === 0) {
      setSuccess('No changes to save')
      return
    }

    setLoading(true)
    try {
      const user = await api.updateProfile(auth.token, body)
      onUpdateUser(user)
      setPassword('')
      setSuccess('Profile updated')
    } catch (err) {
      setError(errorToText(err))
    } finally {
      setLoading(false)
    }
  }

  async function onDelete() {
    setSuccess(null)
    setError(null)
    setLoading(true)
    try {
      await api.deleteProfile(auth.token)
      onDeleted()
    } catch (err) {
      setError(errorToText(err))
    } finally {
      setLoading(false)
    }
  }

  const meta: ReactNode = (
    <div className="meta">
      <div>
        <div className="meta-label">Created</div>
        <div className="meta-value">{formatDate(auth.user.created_at)}</div>
      </div>
      <div>
        <div className="meta-label">Updated</div>
        <div className="meta-value">{formatDate(auth.user.updated_at)}</div>
      </div>
    </div>
  )

  return (
    <section className="card">
      <header className="card-head row">
        <div>
          <h1 className="card-title">Profile</h1>
          <p className="card-subtitle">Update your account information.</p>
        </div>
        {meta}
      </header>

      {error ? <Alert kind="error" title="Request failed" detail={error} /> : null}
      {success ? <Alert kind="success" title={success} /> : null}

      <form
        className="form"
        onSubmit={(e) => {
          void handleSubmit(e)
        }}
      >
        <Field label="Name" value={name} onChange={setName} autoComplete="name" />
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
        />
        <Field
          label="New password (optional)"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Leave blank to keep current password"
          autoComplete="new-password"
        />

        <div className="actions split">
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving…' : 'Save changes'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              void onDelete()
            }}
            disabled={loading}
          >
            {loading ? 'Working…' : 'Delete account'}
          </Button>
        </div>
      </form>
    </section>
  )
}
