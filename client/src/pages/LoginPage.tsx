import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'
import type { LogoutReason } from '../auth/authEvents'

interface LocationState {
  from?: string
  reason?: LogoutReason
}

const REASON_MESSAGES: Partial<Record<LogoutReason, string>> = {
  idle: 'נותקת אוטומטית בשל חוסר פעילות. יש להתחבר מחדש.',
  expired: 'פג תוקף החיבור. יש להתחבר מחדש.',
}

export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const state = (useLocation().state ?? {}) as LocationState

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const redirectTo = state.from && !['/login', '/401'].includes(state.from) ? state.from : '/tasks'

  if (user) return <Navigate to={redirectTo} replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await login(username, password)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'ההתחברות נכשלה'))
    } finally {
      setSubmitting(false)
    }
  }

  const info = state.reason ? REASON_MESSAGES[state.reason] : undefined

  return (
    <div className="center-screen">
      <div className="card login-card">
        <h1>כניסה למערכת</h1>
        <p className="subtitle">מערכת ניהול משימות</p>

        {info && <div className="alert alert--info">{info}</div>}
        {error && (
          <div className="alert alert--error" role="alert">
            {error}
          </div>
        )}

        <form className="form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="username">שם משתמש או אימייל</label>
            <input
              id="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="field">
            <label htmlFor="password">סיסמה</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="btn btn--primary" type="submit" disabled={submitting}>
            {submitting ? 'מתחבר...' : 'כניסה'}
          </button>
        </form>
      </div>
    </div>
  )
}
