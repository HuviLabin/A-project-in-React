import { useCallback, useEffect, useState, type DependencyList } from 'react'

interface Result<T> {
  /** לאיזו "גרסה" של הבקשה שייכת התוצאה */
  key: string | null
  data: T | undefined
  error: unknown
}

/**
 * מריץ פונקציה אסינכרונית כשה-deps משתנים ומחזיר { data, error, loading, reload }.
 * תשובות ישנות (של deps קודמים) נזרקות.
 * ה-deps צריכים להיות ערכים פשוטים (מספרים / מחרוזות / אובייקטים קטנים).
 */
export function useAsync<T>(fn: () => Promise<T>, deps: DependencyList) {
  const [version, setVersion] = useState(0)
  const key = JSON.stringify([...deps, version])
  const [result, setResult] = useState<Result<T>>({ key: null, data: undefined, error: null })

  useEffect(() => {
    let cancelled = false
    fn().then(
      (data) => !cancelled && setResult({ key, data, error: null }),
      (error: unknown) => !cancelled && setResult({ key, data: undefined, error }),
    )
    return () => {
      cancelled = true
    }
    // fn נוצרת מחדש בכל רינדור; התלויות האמיתיות מקודדות ב-key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const setData = useCallback(
    (updater: (prev: T | undefined) => T | undefined) =>
      setResult((r) => ({ ...r, data: updater(r.data) })),
    [],
  )

  const loading = result.key !== key
  return {
    data: result.data,
    error: loading ? null : result.error,
    loading,
    reload,
    setData,
  }
}
