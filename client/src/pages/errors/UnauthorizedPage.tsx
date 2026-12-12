import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { StatusPage } from './StatusPage'

const REDIRECT_SECONDS = 5

/** 401 — הסשן לא תקף. מעביר אוטומטית למסך הכניסה, ושומר לאן לחזור אחרי ההתחברות. */
export default function UnauthorizedPage() {
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from
  const loginState = { from, reason: 'expired' as const }
  const [seconds, setSeconds] = useState(REDIRECT_SECONDS)

  useEffect(() => {
    if (seconds <= 0) {
      navigate('/login', { replace: true, state: { from, reason: 'expired' } })
      return
    }
    const timer = window.setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [seconds, navigate, from])

  return (
    <div className="center-screen">
      <div className="card">
        <StatusPage
          code={401}
          tone="warning"
          title="נדרשת התחברות"
          message={`תוקף החיבור שלך פג או שאינך מחובר/ת. מעבר למסך הכניסה בעוד ${seconds} שניות...`}
          actions={
            <Link className="btn btn--primary" to="/login" replace state={loginState}>
              להתחברות עכשיו
            </Link>
          }
        />
      </div>
    </div>
  )
}
