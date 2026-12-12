import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { tasksApi } from '../../api/endpoints'
import { getErrorMessage } from '../../api/errors'
import { useAuth } from '../../auth/AuthContext'
import { permissions } from '../../auth/permissions'
import { AsyncState } from '../../components/AsyncState'
import { useAsync } from '../../hooks/useAsync'
import { useLookups, type Lookups } from '../../hooks/useLookups'
import type { AuthUser, Task, TaskCreate, TaskPriority, TaskStatus } from '../../types'
import { todayIso } from '../../utils/format'
import { PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS } from '../../utils/labels'
import ForbiddenPage from '../errors/ForbiddenPage'
import NotFoundPage from '../errors/NotFoundPage'

/** דף יצירה (/tasks/new) ועריכה (/tasks/:id/edit) של משימה */
export default function TaskFormPage() {
  const { id } = useParams()
  const isEdit = id !== undefined
  const taskId = Number(id)
  const validId = !isEdit || (Number.isInteger(taskId) && taskId > 0)
  const { user } = useAuth()
  const lookups = useLookups()
  // מאפשר לפתוח "משימה חדשה" עם פרויקט מוגדר מראש (?project=3)
  const defaultProjectId = useSearchParams()[0].get('project') ?? ''

  const { data: task, loading, error, reload } = useAsync(
    () => (isEdit && validId ? tasksApi.get(taskId) : Promise.resolve(undefined)),
    [isEdit, taskId],
  )

  if (!validId) return <NotFoundPage message="המשימה לא נמצאה" />

  return (
    <AsyncState loading={loading} error={error} onRetry={reload} notFoundMessage="המשימה לא נמצאה">
      {isEdit && task && !permissions.canEditTask(user, task) ? (
        <ForbiddenPage message="אין לך הרשאה לערוך משימה זו." />
      ) : (
        // key: מאתחל את הטופס מחדש כשהמשימה נטענת
        <TaskForm
          key={task?.id ?? 'new'}
          task={task}
          defaultProjectId={defaultProjectId}
          user={user}
          lookups={lookups}
        />
      )}
    </AsyncState>
  )
}

interface FormValues {
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  due_date: string
  estimated_hours: string
  project_id: string
  user_id: string
}

function initialValues(task: Task | undefined, defaultProjectId: string): FormValues {
  return {
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? 'todo',
    priority: task?.priority ?? 'low',
    due_date: task?.due_date ?? todayIso(),
    estimated_hours: task ? String(task.estimated_hours) : '1',
    project_id: task ? (task.project_id ? String(task.project_id) : '') : defaultProjectId,
    user_id: task?.user_id ? String(task.user_id) : '',
  }
}

interface FormProps {
  task: Task | undefined
  defaultProjectId: string
  user: AuthUser | null
  lookups: Lookups
}

function TaskForm({ task, defaultProjectId, user, lookups }: FormProps) {
  const navigate = useNavigate()
  const [values, setValues] = useState<FormValues>(() => initialValues(task, defaultProjectId))
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const canAssign = permissions.canAssignToOthers(user)

  const set =
    (field: keyof FormValues) =>
    (e: { target: { value: string } }) =>
      setValues((v) => ({ ...v, [field]: e.target.value }))

  function validate(): string | null {
    if (!values.title.trim()) return 'יש להזין כותרת'
    if (!values.due_date) return 'יש לבחור תאריך יעד'
    const hours = Number(values.estimated_hours)
    if (!Number.isInteger(hours) || hours <= 0) return 'שעות משוערות חייבות להיות מספר שלם גדול מ-0'
    return null
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    const payload: TaskCreate = {
      title: values.title.trim(),
      description: values.description.trim() || null,
      status: values.status,
      priority: values.priority,
      due_date: values.due_date,
      estimated_hours: Number(values.estimated_hours),
      project_id: values.project_id ? Number(values.project_id) : null,
    }
    // רק מנהל קובע אחראי; אצל משתמש רגיל השרת משייך אוטומטית אליו
    if (canAssign) payload.user_id = values.user_id ? Number(values.user_id) : null

    setSaving(true)
    setError(null)
    try {
      const saved = task ? await tasksApi.update(task.id, payload) : await tasksApi.create(payload)
      navigate(`/tasks/${saved.id}`, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'השמירה נכשלה'))
      setSaving(false)
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>{task ? `עריכת משימה: ${task.title}` : 'משימה חדשה'}</h1>
        <Link className="btn" to={task ? `/tasks/${task.id}` : '/tasks'}>
          ביטול
        </Link>
      </div>

      <form className="card form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="alert alert--error" role="alert">
            {error}
          </div>
        )}

        <div className="field">
          <label htmlFor="title">כותרת *</label>
          <input id="title" value={values.title} onChange={set('title')} required autoFocus />
        </div>

        <div className="field">
          <label htmlFor="description">תיאור</label>
          <textarea id="description" value={values.description} onChange={set('description')} />
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="status">סטטוס</label>
            <select id="status" value={values.status} onChange={set('status')}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="priority">עדיפות</label>
            <select id="priority" value={values.priority} onChange={set('priority')}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="due_date">תאריך יעד *</label>
            <input id="due_date" type="date" value={values.due_date} onChange={set('due_date')} required />
          </div>

          <div className="field">
            <label htmlFor="estimated_hours">שעות משוערות *</label>
            <input
              id="estimated_hours"
              type="number"
              min={1}
              step={1}
              value={values.estimated_hours}
              onChange={set('estimated_hours')}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="project_id">פרויקט</label>
            <select id="project_id" value={values.project_id} onChange={set('project_id')}>
              <option value="">ללא פרויקט</option>
              {values.project_id && !lookups.projects.some((p) => String(p.id) === values.project_id) && (
                <option value={values.project_id}>{lookups.projectName(Number(values.project_id))}</option>
              )}
              {lookups.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="user_id">אחראי</label>
            {canAssign ? (
              <select id="user_id" value={values.user_id} onChange={set('user_id')}>
                <option value="">לא משויך</option>
                {lookups.users
                  .filter((u) => u.is_active || String(u.id) === values.user_id)
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.username})
                    </option>
                  ))}
              </select>
            ) : (
              <input id="user_id" value={user?.name ?? ''} disabled />
            )}
          </div>
        </div>

        <div className="btn-row">
          <button className="btn btn--primary" type="submit" disabled={saving}>
            {saving ? 'שומר...' : task ? 'שמירת שינויים' : 'יצירת משימה'}
          </button>
        </div>
      </form>
    </>
  )
}
