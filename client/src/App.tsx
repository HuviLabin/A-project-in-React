import { Navigate, Route, Routes } from 'react-router-dom'
import { IdleWatcher } from './auth/IdleWatcher'
import { permissions } from './auth/permissions'
import { RequireAuth } from './auth/RequireAuth'
import { RequirePermission } from './auth/RequirePermission'
import { Layout } from './components/Layout'
import ForbiddenPage from './pages/errors/ForbiddenPage'
import NotFoundPage from './pages/errors/NotFoundPage'
import UnauthorizedPage from './pages/errors/UnauthorizedPage'
import LoginPage from './pages/LoginPage'
import ProfilePage from './pages/ProfilePage'
import ProjectDetailsPage from './pages/projects/ProjectDetailsPage'
import ProjectsPage from './pages/projects/ProjectsPage'
import TaskDetailsPage from './pages/tasks/TaskDetailsPage'
import TaskFormPage from './pages/tasks/TaskFormPage'
import TasksPage from './pages/tasks/TasksPage'
import UsersPage from './pages/users/UsersPage'

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/401" element={<UnauthorizedPage />} />

        <Route element={<Layout />}>
          <Route element={<RequireAuth />}>
            <Route index element={<Navigate to="/tasks" replace />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route element={<RequirePermission allow={permissions.canCreateTask} />}>
              <Route path="/tasks/new" element={<TaskFormPage />} />
            </Route>
            <Route path="/tasks/:id" element={<TaskDetailsPage />} />
            <Route path="/tasks/:id/edit" element={<TaskFormPage />} />

            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailsPage />} />

            <Route element={<RequirePermission allow={permissions.canViewUsers} />}>
              <Route path="/users" element={<UsersPage />} />
            </Route>
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <IdleWatcher />
    </>
  )
}
