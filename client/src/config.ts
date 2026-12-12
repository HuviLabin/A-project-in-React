export const API_URL: string =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8000'

/** כמה דקות בלי פעילות עד ניתוק אוטומטי */
export const IDLE_TIMEOUT_MINUTES = Number(import.meta.env.VITE_IDLE_TIMEOUT_MINUTES) || 15

/** כמה זמן לפני תפוגת טוקן הגישה כדאי כבר לרענן אותו (שניות) */
export const REFRESH_LEEWAY_SECONDS = 30

export const PAGE_SIZE = 20
