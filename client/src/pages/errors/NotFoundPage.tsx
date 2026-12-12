import { Link, useNavigate } from 'react-router-dom'
import { StatusPage } from './StatusPage'

interface Props {
  /** הודעה ספציפית, למשל "המשימה לא נמצאה" */
  message?: string
}

export default function NotFoundPage({ message }: Props) {
  const navigate = useNavigate()
  return (
    <StatusPage
      code={404}
      title="הדף לא נמצא"
      message={message ?? 'הכתובת שביקשת לא קיימת, או שהפריט נמחק.'}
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
