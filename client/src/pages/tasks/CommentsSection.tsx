import { useState, type FormEvent } from 'react'
import { commentsApi, fetchAll } from '../../api/endpoints'
import { getErrorMessage } from '../../api/errors'
import { AsyncState } from '../../components/AsyncState'
import { useAsync } from '../../hooks/useAsync'
import { formatDateTime } from '../../utils/format'

interface Props {
  taskId: number
  canComment: boolean
  userName: (id: number) => string
}

export function CommentsSection({ taskId, canComment, userName }: Props) {
  const { data: comments, loading, error, reload, setData } = useAsync(
    () => fetchAll((p) => commentsApi.list(taskId, p)),
    [taskId],
  )
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!content.trim()) return
    setSending(true)
    setSendError(null)
    try {
      const created = await commentsApi.create(taskId, content.trim())
      setData((prev) => [...(prev ?? []), created])
      setContent('')
    } catch (err) {
      setSendError(getErrorMessage(err, 'שליחת התגובה נכשלה'))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="card">
      <h2>תגובות {comments && `(${comments.length})`}</h2>

      <AsyncState loading={loading} error={error} onRetry={reload}>
        {comments && comments.length > 0 ? (
          <ul className="comments">
            {comments.map((c) => (
              <li key={c.id} className="comment">
                <div className="comment__meta">
                  {userName(c.user_id)} · {formatDateTime(c.created_at)}
                </div>
                <div className="comment__content">{c.content}</div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">אין תגובות עדיין.</p>
        )}
      </AsyncState>

      {canComment && (
        <form className="form" onSubmit={handleSubmit}>
          {sendError && <div className="alert alert--error">{sendError}</div>}
          <div className="field">
            <label htmlFor="comment">תגובה חדשה</label>
            <textarea id="comment" value={content} onChange={(e) => setContent(e.target.value)} required />
          </div>
          <div>
            <button className="btn btn--primary" type="submit" disabled={sending || !content.trim()}>
              {sending ? 'שולח...' : 'הוספת תגובה'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
