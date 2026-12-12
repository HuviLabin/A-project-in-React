import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { permissions } from '../auth/permissions'
import type { Lookups } from '../hooks/useLookups'
import type { Task } from '../types'
import { formatDate, isOverdue } from '../utils/format'
import { PriorityBadge, StatusBadge } from './Badges'

interface Props {
  tasks: Task[]
  lookups: Lookups
  onDelete: (task: Task) => void
  hideProject?: boolean
}

export function TaskTable({ tasks, lookups, onDelete, hideProject }: Props) {
  const { user } = useAuth()

  if (tasks.length === 0) return <div className="empty">לא נמצאו משימות</div>

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>כותרת</th>
            <th>סטטוס</th>
            <th>עדיפות</th>
            <th>אחראי</th>
            {!hideProject && <th>פרויקט</th>}
            <th>תאריך יעד</th>
            <th>שעות</th>
            <th>פעולות</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id}>
              <td className="muted">{task.id}</td>
              <td>
                <Link to={`/tasks/${task.id}`}>{task.title}</Link>
              </td>
              <td>
                <StatusBadge status={task.status} />
              </td>
              <td>
                <PriorityBadge priority={task.priority} />
              </td>
              <td>{lookups.userName(task.user_id)}</td>
              {!hideProject && (
                <td>
                  {task.project_id ? (
                    <Link to={`/projects/${task.project_id}`}>{lookups.projectName(task.project_id)}</Link>
                  ) : (
                    '—'
                  )}
                </td>
              )}
              <td className={isOverdue(task) ? 'text-danger' : undefined}>{formatDate(task.due_date)}</td>
              <td>{task.estimated_hours}</td>
              <td>
                <div className="btn-row">
                  {/* כפתורי עריכה ומחיקה מוצגים רק למי שמורשה */}
                  {permissions.canEditTask(user, task) && (
                    <Link className="btn btn--sm" to={`/tasks/${task.id}/edit`}>
                      עריכה
                    </Link>
                  )}
                  {permissions.canDeleteTask(user, task) && (
                    <button className="btn btn--sm btn--danger" onClick={() => onDelete(task)}>
                      מחיקה
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
