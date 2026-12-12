import { Link, useNavigate } from 'react-router-dom'
import { StatusPage } from './StatusPage'

export default function ForbiddenPage({ message }: { message?: string }) {
  const navigate = useNavigate()
  return (
    <StatusPage
      code={403}
      tone="danger"
      title="אין הרשאה"
      message={message ?? 'אין לך הרשאה לצפות בדף זה או לבצע את הפעולה.'}
      actions={
        <>
          <Link className="btn btn--primary" to="/">
            לדף הבית
          </Link>
          <button className="btn" onClick={() => navigate(-1)}>
            חזרה
          </button>
        </>
      }
    />
  )
}
