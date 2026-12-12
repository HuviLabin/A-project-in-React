import { createContext, useContext } from 'react'
import type { AuthUser } from '../types'
import type { LogoutReason } from './authEvents'

export interface AuthContextValue {
  /** המשתמש המחובר (מפוענח מטוקן הגישה), או null */
  user: AuthUser | null
  /** למה הסשן האחרון הסתיים (null = לא הסתיים / התחברות חדשה) */
  endReason: LogoutReason | null
  login: (username: string, password: string) => Promise<void>
  logout: (reason?: LogoutReason) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
