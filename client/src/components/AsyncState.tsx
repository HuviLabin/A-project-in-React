import type { ReactNode } from 'react'
import { getErrorMessage, getStatus } from '../api/errors'
import ForbiddenPage from '../pages/errors/ForbiddenPage'
import NotFoundPage from '../pages/errors/NotFoundPage'

export const Spinner = () => <div className="spinner" aria-label="טוען" />

export function ErrorAlert({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className="alert alert--error" role="alert">
      {getErrorMessage(error)}{' '}
      {onRetry && (
        <button className="btn btn--sm" onClick={onRetry}>
          נסו שוב
        </button>
      )}
    </div>
  )
}

interface Props {
  loading: boolean
  error: unknown
  onRetry?: () => void
  notFoundMessage?: string
  children: ReactNode
}

/**
 * מציג טעינה / שגיאה לפי מצב הבקשה.
 * 404 ו-403 מהשרת מוצגים כדפי השגיאה המתאימים.
 * 401 לא מגיע לכאן — ה-interceptor מטפל בו (רענון או ניתוק).
 */
export function AsyncState({ loading, error, onRetry, notFoundMessage, children }: Props) {
  if (loading) return <Spinner />
  if (error) {
    const status = getStatus(error)
    if (status === 404) return <NotFoundPage message={notFoundMessage} />
    if (status === 403) return <ForbiddenPage />
    if (status === 401) return null
    return <ErrorAlert error={error} onRetry={onRetry} />
  }
  return <>{children}</>
}
