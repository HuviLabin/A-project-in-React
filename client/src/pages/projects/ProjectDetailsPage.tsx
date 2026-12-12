import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { projectsApi, tasksApi } from '../../api/endpoints'
import { useAuth } from '../../auth/AuthContext'
import { permissions } from '../../auth/permissions'
import { AsyncState } from '../../components/AsyncState'
import { Pagination } from '../../components/Pagination'
import { TaskTable } from '../../components/TaskTable'
import { PAGE_SIZE } from '../../config'
import { useAsync } from '../../hooks/useAsync'
import { useDeleteTask } from '../../hooks/useDeleteTask'
import { useLookups } from '../../hooks/useLookups'
import { formatDateTime } from '../../utils/format'
import NotFoundPage from '../errors/NotFoundPage'

export default function ProjectDetailsPage() {
  const projectId = Number(useParams().id)
  const valid = Number.isInteger(projectId) && projectId > 0
  const { user } = useAuth()
  const lookups = useLookups()
  const [page, setPage] = useState(1)

  const project = useAsync(
    () => (valid ? projectsApi.get(projectId) : Promise.reject(new Error('invalid id'))),
    [projectId],
  )
  const tasks = useAsync(
    () =>
      valid
        ? tasksApi.list({ project_id: projectId }, { skip: (page - 1) * PAGE_SIZE, limit: PAGE_SIZE })
        : Promise.resolve([]),
    [projectId, page],
  )
  const { deleteTask, deleteError } = useDeleteTask(tasks.reload)

  if (!valid) return <NotFoundPage message="הפרויקט לא נמצא" />

  return (
    <AsyncState
      loading={project.loading}
      error={project.error}
      onRetry={project.reload}
      notFoundMessage="הפרויקט לא נמצא"
    >
      {project.data && (
        <>
          <div className="page-header">
            <h1>{project.data.name}</h1>
            <div className="btn-row">
              <Link className="btn" to="/projects">
                חזרה לפרויקטים
              </Link>
              {permissions.canCreateTask(user) && (
                <Link className="btn btn--primary" to={`/tasks/new?project=${projectId}`}>
                  + משימה חדשה
                </Link>
              )}
            </div>
          </div>

          <div className="card">
            <p className="description">
              {project.data.description || <span className="muted">אין תיאור</span>}
            </p>
            <p className="muted">נוצר: {formatDateTime(project.data.created_at)}</p>
          </div>

          {deleteError && <div className="alert alert--error">{deleteError}</div>}

          <div className="card">
            <h2>משימות בפרויקט</h2>
            <AsyncState loading={tasks.loading} error={tasks.error} onRetry={tasks.reload}>
              <TaskTable tasks={tasks.data ?? []} lookups={lookups} onDelete={deleteTask} hideProject />
              <Pagination page={page} hasNext={(tasks.data?.length ?? 0) === PAGE_SIZE} onChange={setPage} />
            </AsyncState>
          </div>
        </>
      )}
    </AsyncState>
  )
}
