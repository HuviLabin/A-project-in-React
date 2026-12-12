import { useCallback, useState } from 'react'
import { tasksApi } from '../api/endpoints'
import { getErrorMessage } from '../api/errors'
import type { Task } from '../types'

/** מחיקת משימה עם אישור משתמש והודעת שגיאה */
export function useDeleteTask(onDeleted: (task: Task) => void) {
  const [error, setError] = useState<string | null>(null)

  const deleteTask = useCallback(
    async (task: Task) => {
      if (!window.confirm(`למחוק את המשימה "${task.title}"? לא ניתן לבטל פעולה זו.`)) return
      setError(null)
      try {
        await tasksApi.remove(task.id)
        onDeleted(task)
      } catch (err) {
        setError(getErrorMessage(err, 'המחיקה נכשלה'))
      }
    },
    [onDeleted],
  )

  return { deleteTask, deleteError: error }
}
