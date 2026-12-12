import axios from 'axios'

export function getStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

const FIELD_NAMES: Record<string, string> = {
  title: 'כותרת',
  description: 'תיאור',
  due_date: 'תאריך יעד',
  estimated_hours: 'שעות משוערות',
  email: 'אימייל',
  username: 'שם משתמש',
  password: 'סיסמה',
  name: 'שם',
  content: 'תוכן',
}

/** מחלץ הודעת שגיאה קריאה מתשובת FastAPI (detail כמחרוזת או כרשימת שגיאות ולידציה) */
export function getErrorMessage(error: unknown, fallback = 'אירעה שגיאה, נסו שוב'): string {
  if (!axios.isAxiosError(error)) return fallback
  if (!error.response) return 'לא ניתן להתחבר לשרת. בדקו שהשרת פועל.'

  const detail = (error.response.data as { detail?: unknown } | undefined)?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail
      .map((item: { loc?: unknown[]; msg?: string }) => {
        const field = String(item.loc?.at(-1) ?? '')
        const label = FIELD_NAMES[field] ?? field
        return label ? `${label}: ${item.msg}` : item.msg
      })
      .join(' | ')
  }

  switch (error.response.status) {
    case 401:
      return 'נדרשת התחברות'
    case 403:
      return 'אין הרשאה לפעולה זו'
    case 404:
      return 'הפריט לא נמצא'
    default:
      return fallback
  }
}
