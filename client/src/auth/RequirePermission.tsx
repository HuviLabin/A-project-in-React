import { Outlet } from 'react-router-dom'
import ForbiddenPage from '../pages/errors/ForbiddenPage'
import type { AuthUser } from '../types'
import { useAuth } from './AuthContext'

interface Props {
  allow: (user: AuthUser | null) => boolean
}

/** מציג 403 אם למשתמש אין הרשאה לנתיב (למשל מפתח שמנסה להיכנס ל-/users) */
export function RequirePermission({ allow }: Props) {
  const { user } = useAuth()
  return allow(user) ? <Outlet /> : <ForbiddenPage />
}
