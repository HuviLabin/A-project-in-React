import axios, { AxiosHeaders, type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { API_URL, REFRESH_LEEWAY_SECONDS } from '../config'
import { authEvents } from '../auth/authEvents'
import { secondsUntilExpiry, tokenStorage } from '../auth/tokenStorage'
import type { TokenPair } from '../types'

export const http = axios.create({ baseURL: API_URL })

/** לקוח נפרד בלי interceptors — לבקשות login/refresh, כדי לא להיכנס ללולאה */
export const authHttp = axios.create({ baseURL: API_URL })

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean
}

// ---------- רענון טוקן ----------
// כמה בקשות יכולות לגלות במקביל שהטוקן פג; כולן ממתינות לאותו רענון.
let refreshPromise: Promise<string> | null = null

export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    const refreshToken = tokenStorage.getRefreshToken()
    refreshPromise = (async () => {
      if (!refreshToken) throw new Error('missing refresh token')
      const { data } = await authHttp.post<TokenPair>('/auth/refresh', {
        refresh_token: refreshToken,
      })
      tokenStorage.save(data)
      authEvents.emitTokensRefreshed()
      return data.access_token
    })().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

function endSession() {
  tokenStorage.clear()
  authEvents.emitSessionEnded('expired')
}

// ---------- Request: צירוף JWT ----------
http.interceptors.request.use(async (config) => {
  let token = tokenStorage.getAccessToken()

  // רענון יזום: אם הטוקן עומד לפוג — מרעננים לפני השליחה ולא מחכים ל-401
  if (token && secondsUntilExpiry(token) < REFRESH_LEEWAY_SECONDS && tokenStorage.getRefreshToken()) {
    try {
      token = await refreshAccessToken()
    } catch {
      // נמשיך עם הטוקן הישן; ה-401 שיחזור יטופל ב-response interceptor
    }
  }

  if (token) {
    const headers = AxiosHeaders.from(config.headers)
    headers.set('Authorization', `Bearer ${token}`)
    config.headers = headers
  }
  return config
})

// ---------- Response: 401 → ניסיון רענון אחד ----------
http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryableConfig | undefined

    if (error.response?.status !== 401 || !original) {
      return Promise.reject(error)
    }

    if (original._retried || !tokenStorage.getRefreshToken()) {
      endSession()
      return Promise.reject(error)
    }

    original._retried = true
    try {
      const newToken = await refreshAccessToken()
      const headers = AxiosHeaders.from(original.headers)
      headers.set('Authorization', `Bearer ${newToken}`)
      original.headers = headers
      return http(original)
    } catch (refreshError) {
      endSession()
      return Promise.reject(refreshError)
    }
  },
)
