import { useState } from 'react'

import { api, type User } from '../../api'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { Field } from '../../components/Field'
import { errorToText, isEmail } from '../../lib/format'

export type AuthPageProps = Readonly<{
  mode: 'login' | 'register'
  onSuccess: (auth: { token: string; user: User }) => void
}>

export function AuthPage(props: AuthPageProps) {
  const { mode, onSuccess } = props

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const title = mode === 'login' ? 'Login' : 'Create account'
  const subtitle =
    mode === 'login'
      ? 'Sign in to access profile and user list.'
      : 'Register a new user (name, email, password).'

  async function handleSubmit(e: { preventDefault: () => void }) {
    e.preventDefault()
    setError(null)

    if (mode === 'register' && name.trim().length < 3) {
      setError('Name must be at least 3 characters')
      return
    }
    if (!isEmail(email.trim())) {
      setError('Please enter a valid email')
      return
    }
    if (mode === 'register' && password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    if (mode === 'login' && password.length === 0) {
      setError('Password is required')
      return
    }

    setLoading(true)
    try {
      const auth =
        mode === 'login'
          ? await api.login({ email: email.trim(), password })
          : await api.register({
              name: name.trim(),
              email: email.trim(),
              password,
            })
      onSuccess(auth)
    } catch (err) {
      setError(errorToText(err))
    } finally {
      setLoading(false)
    }
  }

  let submitLabel = mode === 'login' ? 'Login' : 'Register'
  if (loading) submitLabel = 'Please wait…'

  return (
    <section className="card">
      <header className="card-head">
        <h1 className="card-title">{title}</h1>
        <p className="card-subtitle">{subtitle}</p>
      </header>

      {error ? <Alert kind="error" title="Request failed" detail={error} /> : null}

      <form
        className="form"
        onSubmit={(e) => {
          void handleSubmit(e)
        }}
      >
        {mode === 'register' ? (
          <Field
            label="Name"
            value={name}
            onChange={setName}
            placeholder="Your name"
            autoComplete="name"
          />
        ) : null}

        <Field
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          autoComplete="email"
        />

        <Field
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder={
            mode === 'register' ? 'At least 8 characters' : 'Your password'
          }
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        />

        <div className="actions">
          <Button type="submit" disabled={loading}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </section>
  )
}
