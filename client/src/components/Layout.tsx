import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { permissions } from '../auth/permissions'
import { RoleBadge } from './Badges'

export function Layout() {
  const { user, logout } = useAuth()

  return (
    <>
      <header className="app-header">
        <div className="app-header__inner">
          <NavLink to="/" className="brand">
            ניהול משימות
          </NavLink>

          {user && (
            <>
              <nav className="nav">
                <NavLink to="/tasks">משימות</NavLink>
                <NavLink to="/projects">פרויקטים</NavLink>
                {permissions.canViewUsers(user) && <NavLink to="/users">משתמשים</NavLink>}
                <NavLink to="/profile">הפרופיל שלי</NavLink>
              </nav>

              <div className="user-box">
                <span className="user-box__name">{user.name}</span>
                <RoleBadge role={user.role} />
                <button className="btn btn--sm" onClick={() => logout('manual')}>
                  יציאה
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      <main className="page">
        <Outlet />
      </main>
    </>
  )
}
