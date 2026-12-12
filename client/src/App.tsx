import { Navigate, Route, Routes } from 'react-router-dom'
import { IdleWatcher } from './auth/IdleWatcher'
import { RequireAuth } from './auth/RequireAuth'
import { Layout } from './components/Layout'
import ForbiddenPage from './pages/errors/ForbiddenPage'
import NotFoundPage from './pages/errors/NotFoundPage'
import UnauthorizedPage from './pages/errors/UnauthorizedPage'
import LoginPage from './pages/LoginPage'

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/401" element={<UnauthorizedPage />} />

        <Route element={<Layout />}>
          <Route element={<RequireAuth />}>
            <Route index element={<Navigate to="/tasks" replace />} />
            <Route path="/tasks" element={<h1>משימות</h1>} />
          </Route>

          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <IdleWatcher />
    </>
  )
}
