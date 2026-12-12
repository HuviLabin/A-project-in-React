import { useState } from 'react'
import { usersApi } from '../../api/endpoints'
import { getErrorMessage } from '../../api/errors'
import { useAuth } from '../../auth/AuthContext'
import { permissions } from '../../auth/permissions'
import { AsyncState } from '../../components/AsyncState'
import { RoleBadge } from '../../components/Badges'
import { Pagination } from '../../components/Pagination'
import { PAGE_SIZE } from '../../config'
import { useAsync } from '../../hooks/useAsync'
import type { User } from '../../types'
import { formatDateTime } from '../../utils/format'
import { UserForm } from './UserForm'

/** רשימת משתמשים — מנהל ומזכיר. יצירה ומחיקה — מנהל בלבד. */
export default function UsersPage() {
  const { user: me } = useAuth()
  const canManage = permissions.canManageUsers(me)
  const [page, setPage] = useState(1)
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const { data: users, loading, error, reload } = useAsync(
    () => usersApi.list({ skip: (page - 1) * PAGE_SIZE, limit: PAGE_SIZE }),
    [page],
  )

  function onCreated(user: User) {
    setShowForm(false)
    setMessage({ type: 'success', text: `המשתמש "${user.name}" נוצר בהצלחה` })
    reload()
  }

  async function handleDelete(user: User) {
    if (!window.confirm(`למחוק את המשתמש "${user.name}"?`)) return
    setMessage(null)
    try {
      await usersApi.remove(user.id)
      setMessage({ type: 'success', text: `המשתמש "${user.name}" נמחק` })
      reload()
    } catch (err) {
      // 409 — לשרת יש משתמשים עם משימות/תגובות שאי אפשר למחוק
      setMessage({ type: 'error', text: getErrorMessage(err, 'המחיקה נכשלה') })
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>משתמשים</h1>
        {canManage && !showForm && (
          <button
            className="btn btn--primary"
            onClick={() => {
              setMessage(null)
              setShowForm(true)
            }}
          >
            + משתמש חדש
          </button>
        )}
      </div>

      {message && <div className={`alert alert--${message.type}`}>{message.text}</div>}
      {canManage && showForm && <UserForm onCreated={onCreated} onCancel={() => setShowForm(false)} />}

      <div className="card">
        <AsyncState loading={loading} error={error} onRetry={reload}>
          {users && users.length > 0 ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>שם</th>
                    <th>שם משתמש</th>
                    <th>אימייל</th>
                    <th>תפקיד</th>
                    <th>סטטוס</th>
                    <th>נוצר</th>
                    {canManage && <th>פעולות</th>}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="muted">{u.id}</td>
                      <td>{u.name}</td>
                      <td>{u.username}</td>
                      <td>{u.email}</td>
                      <td>
                        <RoleBadge role={u.role} />
                      </td>
                      <td>
                        {u.is_active ? (
                          <span className="badge badge--done">פעיל</span>
                        ) : (
                          <span className="badge badge--inactive">לא פעיל</span>
                        )}
                      </td>
                      <td>{formatDateTime(u.created_at)}</td>
                      {canManage && (
                        <td>
                          {u.id !== me?.id && (
                            <button className="btn btn--sm btn--danger" onClick={() => handleDelete(u)}>
                              מחיקה
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty">אין משתמשים להצגה</div>
          )}
          <Pagination page={page} hasNext={(users?.length ?? 0) === PAGE_SIZE} onChange={setPage} />
        </AsyncState>
      </div>
    </>
  )
}
