import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../api/endpoints'
import { IDLE_TIMEOUT_MINUTES } from '../config'
import type { AuthUser } from '../types'
import { clearActivity, isIdleExpired, markActivity } from './activity'
import { AuthContext, type AuthContextValue } from './AuthContext'
import { authEvents, type LogoutReason } from './authEvents'
import { isRefreshTokenAlive, tokenStorage, userFromToken } from './tokenStorage'

const IDLE_TIMEOUT_MS = IDLE_TIMEOUT_MINUTES * 60 * 1000

/** משחזר את המשתמש מהטוקנים השמורים בטעינת האפליקציה */
function restoreUser(): AuthUser | null {
  const sessionAlive =
    isRefreshTokenAlive(tokenStorage.getRefreshToken()) && !isIdleExpired(IDLE_TIMEOUT_MS)
  const user = sessionAlive ? userFromToken(tokenStorage.getAccessToken()) : null
  if (!user) {
    tokenStorage.clear()
    clearActivity()
  }
  return user
}

function sameUser(a: AuthUser | null, b: AuthUser | null) {
  return (
    a === b ||
    (!!a && !!b && a.id === b.id && a.role === b.role && a.name === b.name && a.username === b.username)
  )
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [user, setUser] = useState<AuthUser | null>(restoreUser)
  const [endReason, setEndReason] = useState<LogoutReason | null>(null)
  const userRef = useRef(user)
  useEffect(() => {
    userRef.current = user
  }, [user])

  const updateUserFromStorage = useCallback(() => {
    const next = userFromToken(tokenStorage.getAccessToken())
    setUser((prev) => (sameUser(prev, next) ? prev : next))
  }, [])

  const logout = useCallback(
    (reason: LogoutReason = 'manual') => {
      tokenStorage.clear()
      clearActivity()
      // כמה בקשות שנכשלו במקביל עלולות לבקש ניתוק — מטפלים רק בראשונה
      if (!userRef.current) return
      userRef.current = null
      setUser(null)
      setEndReason(reason)

      if (reason === 'expired') {
        // 401 — הסשן פג. מציגים דף 401 שמוביל לכניסה, ושומרים לאן לחזור.
        const from = window.location.pathname + window.location.search
        navigate('/401', { replace: true, state: { from } })
      } else {
        navigate('/login', { replace: true, state: { reason } })
      }
    },
    [navigate],
  )

  const login = useCallback(async (username: string, password: string) => {
    const tokens = await authApi.login(username.trim(), password)
    const loggedIn = userFromToken(tokens.access_token)
    if (!loggedIn) throw new Error('התקבל טוקן לא תקין מהשרת')
    tokenStorage.save(tokens)
    markActivity()
    setEndReason(null)
    setUser(loggedIn)
  }, [])

  // שכבת ה-API מודיעה שהסשן נגמר (refresh נכשל) / שהטוקן רוענן
  useEffect(() => authEvents.onSessionEnded(logout), [logout])
  useEffect(() => authEvents.onTokensRefreshed(updateUserFromStorage), [updateUserFromStorage])

  // סנכרון בין טאבים: יציאה בטאב אחד מנתקת את כולם
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && !tokenStorage.isTokenKey(event.key)) return
      if (!tokenStorage.getAccessToken()) {
        if (userRef.current) {
          userRef.current = null
          setUser(null)
          navigate('/login', { replace: true, state: { reason: 'manual' } })
        }
      } else {
        updateUserFromStorage()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [navigate, updateUserFromStorage])

  const value = useMemo<AuthContextValue>(
    () => ({ user, endReason, login, logout }),
    [user, endReason, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
