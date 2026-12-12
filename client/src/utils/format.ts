const dateFormatter = new Intl.DateTimeFormat('he-IL', { dateStyle: 'medium' })
const dateTimeFormatter = new Intl.DateTimeFormat('he-IL', { dateStyle: 'short', timeStyle: 'short' })

/** "2026-12-31" → תאריך מקומי (בלי הזזת אזור זמן) */
export function formatDate(isoDate: string | null | undefined): string {
  if (!isoDate) return '—'
  const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number)
  if (!y || !m || !d) return isoDate
  return dateFormatter.format(new Date(y, m - 1, d))
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : dateTimeFormatter.format(date)
}

/** תאריך היום בפורמט YYYY-MM-DD (לפי השעון המקומי) */
export function todayIso(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function isOverdue(task: { due_date: string; status: string }): boolean {
  return task.status !== 'done' && task.due_date < todayIso()
}
