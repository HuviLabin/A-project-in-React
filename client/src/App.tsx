import { Navigate, Route, Routes } from 'react-router-dom'
import { IdleWatcher } from './auth/IdleWatcher'
import { RequireAuth } from './auth/RequireAuth'
import { Layout } from './components/Layout'
import LoginPage from './pages/LoginPage'

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<Layout />}>
          <Route element={<RequireAuth />}>
            <Route index element={<Navigate to="/tasks" replace />} />
            <Route path="/tasks" element={<h1>משימות</h1>} />
          </Route>
        </Route>
      </Routes>
      <IdleWatcher />
    </>
  )
}
