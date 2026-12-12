import { useEffect, useRef, useState } from 'react'
import { IDLE_TIMEOUT_MINUTES } from '../config'
import { getLastActivity, markActivity } from './activity'
import { useAuth } from './AuthContext'

const TIMEOUT_MS = IDLE_TIMEOUT_MINUTES * 60 * 1000
/** כמה זמן לפני הניתוק מציגים אזהרה */
const WARNING_MS = Math.min(60 * 1000, TIMEOUT_MS / 2)
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'wheel'] as const

/**
 * ניתוק אוטומטי אחרי IDLE_TIMEOUT_MINUTES דקות ללא פעילות.
 * דקה לפני הניתוק מוצגת אזהרה עם ספירה לאחור.
 */
export function IdleWatcher() {
  const { user, logout } = useAuth()
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null)
  const logoutRef = useRef(logout)
  useEffect(() => {
    logoutRef.current = logout
  }, [logout])

  useEffect(() => {
    if (!user) return

    markActivity()
    let lastWrite = Date.now()
    const onActivity = () => {
      // מצמצמים כתיבות ל-localStorage (mousemove נורה המון פעמים)
      const now = Date.now()
      if (now - lastWrite > 1000) {
        lastWrite = now
        markActivity()
      }
    }
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))

    const interval = window.setInterval(() => {
      const remaining = TIMEOUT_MS - (Date.now() - getLastActivity())
      if (remaining <= 0) {
        logoutRef.current('idle')
      } else if (remaining <= WARNING_MS) {
        setSecondsLeft(Math.ceil(remaining / 1000))
      } else {
        setSecondsLeft(null)
      }
    }, 1000)

    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity))
      window.clearInterval(interval)
      setSecondsLeft(null)
    }
  }, [user])

  if (!user || secondsLeft === null) return null

  return (
    <div className="idle-warning" role="alert">
      <span>בשל חוסר פעילות, תנותק/י בעוד {secondsLeft} שניות.</span>
      <button
        className="btn btn--sm btn--primary"
        onClick={() => {
          markActivity()
          setSecondsLeft(null)
        }}
      >
        הישאר/י מחובר/ת
      </button>
    </div>
  )
}
