import { authApi } from '../api/endpoints'
import { useAuth } from '../auth/AuthContext'
import { permissions } from '../auth/permissions'
import { AsyncState } from '../components/AsyncState'
import { RoleBadge } from '../components/Badges'
import { useAsync } from '../hooks/useAsync'
import { formatDateTime } from '../utils/format'

export default function ProfilePage() {
  const { user } = useAuth()
  const { data: me, loading, error, reload } = useAsync(() => authApi.me(), [])

  // מה המשתמש יכול לעשות — מחושב מהתפקיד שבטוקן
  const abilities = [
    [permissions.canReadAll(user) ? 'צפייה בכל המשימות והפרויקטים' : 'צפייה במשימות שלך בלבד', true],
    ['יצירת משימות', permissions.canCreateTask(user)],
    [
      permissions.canAssignToOthers(user) ? 'עריכת ומחיקת כל משימה' : 'עריכת ומחיקת המשימות שלך',
      permissions.canCreateTask(user),
    ],
    ['שיוך משימות למשתמשים אחרים', permissions.canAssignToOthers(user)],
    ['יצירת פרויקטים', permissions.canCreateProject(user)],
    ['צפייה ברשימת המשתמשים', permissions.canViewUsers(user)],
    ['יצירה ומחיקה של משתמשים', permissions.canManageUsers(user)],
  ] as const

  return (
    <>
      <div className="page-header">
        <h1>הפרופיל שלי</h1>
      </div>

      <AsyncState loading={loading} error={error} onRetry={reload}>
        {me && (
          <div className="card">
            <h2>
              {me.name} <RoleBadge role={me.role} />
            </h2>
            <dl className="details-grid">
              <div>
                <dt>שם משתמש</dt>
                <dd>{me.username}</dd>
              </div>
              <div>
                <dt>אימייל</dt>
                <dd>{me.email}</dd>
              </div>
              <div>
                <dt>סטטוס</dt>
                <dd>{me.is_active ? 'פעיל' : 'לא פעיל'}</dd>
              </div>
              <div>
                <dt>נוצר</dt>
                <dd>{formatDateTime(me.created_at)}</dd>
              </div>
            </dl>
          </div>
        )}
      </AsyncState>

      <div className="card">
        <h2>ההרשאות שלך</h2>
        <ul>
          {abilities.map(([label, allowed]) => (
            <li key={label} className={allowed ? undefined : 'muted'}>
              {allowed ? '✔' : '✖'} {label}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
