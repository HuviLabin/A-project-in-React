import { useCallback, useMemo } from 'react'
import { fetchAll, projectsApi, usersApi } from '../api/endpoints'
import { useAsync } from './useAsync'

/**
 * טוען רשימות פרויקטים ומשתמשים לצורך הצגת שמות ובחירה בטפסים.
 * השרת כבר מסנן לפי הרשאות: מפתח יקבל רק את עצמו ורק פרויקטים שיש לו בהם משימות.
 */
export function useLookups() {
  const { data, loading } = useAsync(
    () =>
      Promise.all([
        fetchAll((p) => projectsApi.list(p)),
        fetchAll((p) => usersApi.list(p)),
      ]).catch(() => [[], []] as const),
    [],
  )

  const projects = useMemo(() => data?.[0] ?? [], [data])
  const users = useMemo(() => data?.[1] ?? [], [data])

  const projectsById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects])
  const usersById = useMemo(() => new Map(users.map((u) => [u.id, u])), [users])

  const projectName = useCallback(
    (id: number | null | undefined) =>
      id == null ? '—' : (projectsById.get(id)?.name ?? `פרויקט #${id}`),
    [projectsById],
  )
  const userName = useCallback(
    (id: number | null | undefined) =>
      id == null ? 'לא משויך' : (usersById.get(id)?.name ?? `משתמש #${id}`),
    [usersById],
  )

  return { projects, users, projectName, userName, loading }
}

export type Lookups = ReturnType<typeof useLookups>
