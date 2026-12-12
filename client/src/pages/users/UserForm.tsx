import { useState, type FormEvent } from 'react'
import { usersApi } from '../../api/endpoints'
import { getErrorMessage } from '../../api/errors'
import { ROLE_LABELS } from '../../auth/permissions'
import type { Role, User, UserCreate } from '../../types'

const ROLES = Object.keys(ROLE_LABELS) as Role[]
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const EMPTY: UserCreate = {
  name: '',
  email: '',
  username: '',
  password: '',
  role: 'developer',
  is_active: true,
}

interface Props {
  onCreated: (user: User) => void
  onCancel: () => void
}

export function UserForm({ onCreated, onCancel }: Props) {
  const [values, setValues] = useState<UserCreate>(EMPTY)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const set = <K extends keyof UserCreate>(field: K, value: UserCreate[K]) =>
    setValues((v) => ({ ...v, [field]: value }))

  function validate(): string | null {
    if (!values.name.trim()) return 'יש להזין שם'
    if (!values.username.trim()) return 'יש להזין שם משתמש'
    if (!EMAIL_RE.test(values.email.trim())) return 'כתובת האימייל אינה תקינה'
    if (values.password.length < 6) return 'הסיסמה חייבת להכיל לפחות 6 תווים'
    return null
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }
    setSaving(true)
    setError(null)
    try {
      onCreated(
        await usersApi.create({
          ...values,
          name: values.name.trim(),
          email: values.email.trim(),
          username: values.username.trim(),
        }),
      )
    } catch (err) {
      setError(getErrorMessage(err, 'יצירת המשתמש נכשלה'))
      setSaving(false)
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h2>משתמש חדש</h2>
      {error && <div className="alert alert--error">{error}</div>}

      <div className="form-grid">
        <div className="field">
          <label htmlFor="u-name">שם מלא *</label>
          <input id="u-name" value={values.name} onChange={(e) => set('name', e.target.value)} autoFocus />
        </div>
        <div className="field">
          <label htmlFor="u-username">שם משתמש *</label>
          <input
            id="u-username"
            autoComplete="off"
            value={values.username}
            onChange={(e) => set('username', e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="u-email">אימייל *</label>
          <input
            id="u-email"
            type="email"
            dir="ltr"
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="u-password">סיסמה *</label>
          <input
            id="u-password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={(e) => set('password', e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="u-role">תפקיד</label>
          <select id="u-role" value={values.role} onChange={(e) => set('role', e.target.value as Role)}>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
        </div>
        <div className="field field--checkbox">
          <input
            id="u-active"
            type="checkbox"
            checked={values.is_active}
            onChange={(e) => set('is_active', e.target.checked)}
          />
          <label htmlFor="u-active">משתמש פעיל</label>
        </div>
      </div>

      <div className="btn-row">
        <button className="btn btn--primary" type="submit" disabled={saving}>
          {saving ? 'יוצר...' : 'יצירה'}
        </button>
        <button className="btn" type="button" onClick={onCancel}>
          ביטול
        </button>
      </div>
    </form>
  )
}
