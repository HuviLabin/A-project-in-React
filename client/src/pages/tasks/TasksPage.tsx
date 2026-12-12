import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { tasksApi } from '../../api/endpoints'
import { useAuth } from '../../auth/AuthContext'
import { permissions } from '../../auth/permissions'
import { AsyncState } from '../../components/AsyncState'
import { Pagination } from '../../components/Pagination'
import { TaskTable } from '../../components/TaskTable'
import { PAGE_SIZE } from '../../config'
import { useAsync } from '../../hooks/useAsync'
import { useDeleteTask } from '../../hooks/useDeleteTask'
import { useLookups } from '../../hooks/useLookups'
import type { TaskFilters, TaskPriority, TaskStatus } from '../../types'
import { PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS } from '../../utils/labels'

const toNumber = (value: string | null) => (value ? Number(value) || undefined : undefined)

export default function TasksPage() {
  const { user } = useAuth()
  const lookups = useLookups()
  const [params, setParams] = useSearchParams()

  // הפילטרים נשמרים ב-URL — אפשר לרענן / לשתף קישור / לחזור אחורה
  const filters: TaskFilters = {
    status_filter: (params.get('status') as TaskStatus) || undefined,
    priority: (params.get('priority') as TaskPriority) || undefined,
    user_id: toNumber(params.get('user')),
    project_id: toNumber(params.get('project')),
  }
  const page = toNumber(params.get('page')) ?? 1

  const { data: tasks, loading, error, reload } = useAsync(
    () => tasksApi.list(filters, { skip: (page - 1) * PAGE_SIZE, limit: PAGE_SIZE }),
    [filters.status_filter, filters.priority, filters.user_id, filters.project_id, page],
  )

  const { deleteTask, deleteError } = useDeleteTask(useCallback(() => reload(), [reload]))

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  const hasFilters = ['status', 'priority', 'user', 'project'].some((k) => params.has(k))

  return (
    <>
      <div className="page-header">
        <h1>{permissions.canReadAll(user) ? 'כל המשימות' : 'המשימות שלי'}</h1>
        {permissions.canCreateTask(user) && (
          <Link className="btn btn--primary" to="/tasks/new">
            + משימה חדשה
          </Link>
        )}
      </div>

      <div className="card">
        <div className="filters">
          <div className="field">
            <label htmlFor="f-status">סטטוס</label>
            <select id="f-status" value={params.get('status') ?? ''} onChange={(e) => setParam('status', e.target.value)}>
              <option value="">הכל</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="f-priority">עדיפות</label>
            <select
              id="f-priority"
              value={params.get('priority') ?? ''}
              onChange={(e) => setParam('priority', e.target.value)}
            >
              <option value="">הכל</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="f-project">פרויקט</label>
            <select
              id="f-project"
              value={params.get('project') ?? ''}
              onChange={(e) => setParam('project', e.target.value)}
            >
              <option value="">הכל</option>
              {lookups.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* סינון לפי משתמש רלוונטי רק למי שרואה משימות של כולם */}
          {permissions.canReadAll(user) && (
            <div className="field">
              <label htmlFor="f-user">אחראי</label>
              <select id="f-user" value={params.get('user') ?? ''} onChange={(e) => setParam('user', e.target.value)}>
                <option value="">הכל</option>
                {lookups.users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {hasFilters && (
            <button className="btn" onClick={() => setParams(new URLSearchParams())}>
              ניקוי סינון
            </button>
          )}
        </div>
      </div>

      {deleteError && <div className="alert alert--error">{deleteError}</div>}

      <div className="card">
        <AsyncState loading={loading} error={error} onRetry={reload}>
          <TaskTable tasks={tasks ?? []} lookups={lookups} onDelete={deleteTask} />
          <Pagination
            page={page}
            hasNext={(tasks?.length ?? 0) === PAGE_SIZE}
            onChange={(p) => setParam('page', p > 1 ? String(p) : '')}
          />
        </AsyncState>
      </div>
    </>
  )
}
