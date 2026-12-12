import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { projectsApi } from '../../api/endpoints'
import { getErrorMessage } from '../../api/errors'
import { useAuth } from '../../auth/AuthContext'
import { permissions } from '../../auth/permissions'
import { AsyncState } from '../../components/AsyncState'
import { Pagination } from '../../components/Pagination'
import { PAGE_SIZE } from '../../config'
import { useAsync } from '../../hooks/useAsync'
import type { Project } from '../../types'
import { formatDateTime } from '../../utils/format'

export default function ProjectsPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [showForm, setShowForm] = useState(false)
  const [created, setCreated] = useState<string | null>(null)

  const { data: projects, loading, error, reload } = useAsync(
    () => projectsApi.list({ skip: (page - 1) * PAGE_SIZE, limit: PAGE_SIZE }),
    [page],
  )

  function onCreated(project: Project) {
    setShowForm(false)
    setCreated(`הפרויקט "${project.name}" נוצר בהצלחה`)
    reload()
  }

  return (
    <>
      <div className="page-header">
        <h1>פרויקטים</h1>
        {/* רק מנהל יכול ליצור פרויקט */}
        {permissions.canCreateProject(user) && !showForm && (
          <button
            className="btn btn--primary"
            onClick={() => {
              setCreated(null)
              setShowForm(true)
            }}
          >
            + פרויקט חדש
          </button>
        )}
      </div>

      {created && <div className="alert alert--success">{created}</div>}
      {showForm && <ProjectForm onCreated={onCreated} onCancel={() => setShowForm(false)} />}

      {!permissions.canReadAll(user) && (
        <p className="muted">מוצגים פרויקטים שיש לך בהם משימות.</p>
      )}

      <div className="card">
        <AsyncState loading={loading} error={error} onRetry={reload}>
          {projects && projects.length > 0 ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>שם</th>
                    <th>תיאור</th>
                    <th>נוצר</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p) => (
                    <tr key={p.id}>
                      <td className="muted">{p.id}</td>
                      <td>
                        <Link to={`/projects/${p.id}`}>{p.name}</Link>
                      </td>
                      <td>{p.description || <span className="muted">—</span>}</td>
                      <td>{formatDateTime(p.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty">אין פרויקטים להצגה</div>
          )}
          <Pagination page={page} hasNext={(projects?.length ?? 0) === PAGE_SIZE} onChange={setPage} />
        </AsyncState>
      </div>
    </>
  )
}

function ProjectForm({ onCreated, onCancel }: { onCreated: (p: Project) => void; onCancel: () => void }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      setError('יש להזין שם פרויקט')
      return
    }
    setSaving(true)
    setError(null)
    try {
      onCreated(await projectsApi.create({ name: name.trim(), description: description.trim() || null }))
    } catch (err) {
      setError(getErrorMessage(err, 'יצירת הפרויקט נכשלה'))
      setSaving(false)
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h2>פרויקט חדש</h2>
      {error && <div className="alert alert--error">{error}</div>}
      <div className="field">
        <label htmlFor="p-name">שם *</label>
        <input id="p-name" value={name} onChange={(e) => setName(e.target.value)} autoFocus required />
      </div>
      <div className="field">
        <label htmlFor="p-desc">תיאור</label>
        <textarea id="p-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="btn-row">
        <button className="btn btn--primary" type="submit" disabled={saving}>
          {saving ? 'יוצר...' : 'יצירה'}
        </button>
        <button className="btn" type="button" onClick={onCancel}>
          ביטול
        </button>
      </div>
    </form>
  )
}
