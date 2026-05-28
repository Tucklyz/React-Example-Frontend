import { useCallback, useEffect, useState } from 'react'

import { api, type User } from '../../api'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { errorToText, formatDate } from '../../lib/format'

export type UsersPageProps = Readonly<{ token: string }>

export function UsersPage(props: UsersPageProps) {
  const { token } = props

  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    setLoading(true)
    try {
      const result = await api.listUsers(token)
      setUsers(result)
    } catch (err) {
      setError(errorToText(err))
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    const id = setTimeout(() => {
      void load()
    }, 0)
    return () => clearTimeout(id)
  }, [load])

  return (
    <section className="card">
      <header className="card-head row">
        <div>
          <h1 className="card-title">Users</h1>
          <p className="card-subtitle">All users in the system (admin-style list).</p>
        </div>
        <div className="actions">
          <Button
            variant="secondary"
            onClick={() => {
              void load()
            }}
            disabled={loading}
          >
            {loading ? 'Loading…' : 'Refresh'}
          </Button>
        </div>
      </header>

      {error ? <Alert kind="error" title="Failed to load users" detail={error} /> : null}

      <div className="table">
        <div className="thead">
          <div>ID</div>
          <div>Name</div>
          <div>Email</div>
          <div>Created</div>
        </div>
        {users.length === 0 && !loading ? (
          <div className="trow empty">No users</div>
        ) : null}
        {users.map((u) => (
          <div className="trow" key={u.id}>
            <div className="mono">{u.id}</div>
            <div>{u.name}</div>
            <div className="mono">{u.email}</div>
            <div className="muted">{formatDate(u.created_at)}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
