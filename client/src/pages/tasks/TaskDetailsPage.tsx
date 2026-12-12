import { useCallback } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { tasksApi } from '../../api/endpoints'
import { useAuth } from '../../auth/AuthContext'
import { permissions } from '../../auth/permissions'
import { AsyncState } from '../../components/AsyncState'
import { PriorityBadge, StatusBadge } from '../../components/Badges'
import { useAsync } from '../../hooks/useAsync'
import { useDeleteTask } from '../../hooks/useDeleteTask'
import { useLookups } from '../../hooks/useLookups'
import { formatDate, formatDateTime, isOverdue } from '../../utils/format'
import NotFoundPage from '../errors/NotFoundPage'
import { CommentsSection } from './CommentsSection'

export default function TaskDetailsPage() {
  const taskId = Number(useParams().id)
  const { user } = useAuth()
  const navigate = useNavigate()
  const lookups = useLookups()

  const valid = Number.isInteger(taskId) && taskId > 0
  const { data: task, loading, error, reload } = useAsync(
    () => (valid ? tasksApi.get(taskId) : Promise.reject(new Error('invalid id'))),
    [taskId],
  )
  const { deleteTask, deleteError } = useDeleteTask(
    useCallback(() => navigate('/tasks', { replace: true }), [navigate]),
  )

  if (!valid) return <NotFoundPage message="המשימה לא נמצאה" />

  return (
    <AsyncState loading={loading} error={error} onRetry={reload} notFoundMessage="המשימה לא נמצאה">
      {task && (
        <>
          <div className="page-header">
            <h1>{task.title}</h1>
            <div className="btn-row">
              <Link className="btn" to="/tasks">
                חזרה לרשימה
              </Link>
              {permissions.canEditTask(user, task) && (
                <Link className="btn btn--primary" to={`/tasks/${task.id}/edit`}>
                  עריכה
                </Link>
              )}
              {permissions.canDeleteTask(user, task) && (
                <button className="btn btn--danger" onClick={() => deleteTask(task)}>
                  מחיקה
                </button>
              )}
            </div>
          </div>

          {deleteError && <div className="alert alert--error">{deleteError}</div>}

          <div className="card">
            <div className="btn-row">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>

            <dl className="details-grid">
              <div>
                <dt>אחראי</dt>
                <dd>{lookups.userName(task.user_id)}</dd>
              </div>
              <div>
                <dt>פרויקט</dt>
                <dd>
                  {task.project_id ? (
                    <Link to={`/projects/${task.project_id}`}>{lookups.projectName(task.project_id)}</Link>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
              <div>
                <dt>תאריך יעד</dt>
                <dd className={isOverdue(task) ? 'text-danger' : undefined}>
                  {formatDate(task.due_date)}
                  {isOverdue(task) && ' (באיחור)'}
                </dd>
              </div>
              <div>
                <dt>שעות משוערות</dt>
                <dd>{task.estimated_hours}</dd>
              </div>
              <div>
                <dt>נוצרה</dt>
                <dd>{formatDateTime(task.created_at)}</dd>
              </div>
            </dl>

            <h3>תיאור</h3>
            <p className="description">{task.description || <span className="muted">אין תיאור</span>}</p>
          </div>

          <CommentsSection
            taskId={task.id}
            canComment={permissions.canCommentOnTask(user, task)}
            userName={lookups.userName}
          />
        </>
      )}
    </AsyncState>
  )
}
