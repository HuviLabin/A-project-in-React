import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

/**
 * עוטף נתיבים שדורשים התחברות.
 * משתמש לא מחובר מועבר למסך הכניסה (או לדף 401 אם הסשן פג),
 * ואחרי ההתחברות חוזר לדף שביקש.
 */
export function RequireAuth() {
  const { user, endReason } = useAuth()
  const location = useLocation()

  if (!user) {
    const from = location.pathname + location.search
    if (endReason === 'expired') return <Navigate to="/401" replace state={{ from }} />
    // אחרי יציאה יזומה לא חוזרים לדף הקודם (אולי יתחבר משתמש אחר)
    if (endReason === 'manual') return <Navigate to="/login" replace state={{ reason: 'manual' }} />
    return <Navigate to="/login" replace state={{ from, reason: endReason ?? undefined }} />
  }
  return <Outlet />
}
