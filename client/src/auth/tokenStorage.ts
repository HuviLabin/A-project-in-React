import { jwtDecode } from 'jwt-decode'
import type { AccessTokenClaims, AuthUser, TokenPair } from '../types'

const ACCESS_KEY = 'tm.accessToken'
const REFRESH_KEY = 'tm.refreshToken'

export const tokenStorage = {
  getAccessToken: () => localStorage.getItem(ACCESS_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_KEY),

  save(tokens: Pick<TokenPair, 'access_token' | 'refresh_token'>) {
    localStorage.setItem(ACCESS_KEY, tokens.access_token)
    localStorage.setItem(REFRESH_KEY, tokens.refresh_token)
  },

  clear() {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
  },

  /** האם המפתח ששונה (באירוע storage מטאב אחר) שייך לטוקנים */
  isTokenKey: (key: string | null) => key === ACCESS_KEY || key === REFRESH_KEY,
}

export function decodeAccessToken(token: string | null): AccessTokenClaims | null {
  if (!token) return null
  try {
    const claims = jwtDecode<AccessTokenClaims>(token)
    if (claims.type !== 'access' || !claims.sub || !claims.role) return null
    return claims
  } catch {
    return null
  }
}

export function userFromToken(token: string | null): AuthUser | null {
  const claims = decodeAccessToken(token)
  if (!claims) return null
  return {
    id: Number(claims.sub),
    role: claims.role,
    username: claims.username,
    name: claims.name,
  }
}

/** שניות שנותרו עד תפוגת הטוקן (שלילי = פג) */
export function secondsUntilExpiry(token: string | null): number {
  const claims = decodeAccessToken(token)
  if (!claims?.exp) return -1
  return claims.exp - Date.now() / 1000
}

/** בדיקה בסיסית של refresh token (בלי אימות חתימה — את זה עושה השרת) */
export function isRefreshTokenAlive(token: string | null): boolean {
  if (!token) return false
  try {
    const { exp } = jwtDecode<{ exp?: number }>(token)
    return !exp || exp > Date.now() / 1000
  } catch {
    return false
  }
}
