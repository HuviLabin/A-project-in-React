// הרשאות בצד הקליינט — מראה של server/permissions.py.
// מטרתן חוויית משתמש (להסתיר כפתורים שאין טעם להציג).
// האבטחה האמיתית נשארת בשרת, שבודק כל בקשה מחדש.

import type { AuthUser, Role, Task } from '../types'

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'מנהל',
  secretary: 'מזכיר',
  developer: 'מפתח',
}

const isAdmin = (user: AuthUser | null) => user?.role === 'admin'

/** מנהל ומזכיר רואים את כל הנתונים; מפתח — רק את שלו */
const canReadAll = (user: AuthUser | null) =>
  user?.role === 'admin' || user?.role === 'secretary'

/** מנהל — בכל משימה; מפתח — רק במשימה שלו; מזכיר — אף פעם */
const canWriteTask = (user: AuthUser | null, task: Pick<Task, 'user_id'>) =>
  isAdmin(user) || (user?.role === 'developer' && task.user_id === user.id)

export const permissions = {
  canReadAll,
  canViewUsers: canReadAll,
  canManageUsers: isAdmin,
  canCreateProject: isAdmin,
  canCreateTask: (user: AuthUser | null) => !!user && user.role !== 'secretary',
  canAssignToOthers: isAdmin,
  canEditTask: canWriteTask,
  canDeleteTask: canWriteTask,
  canCommentOnTask: canWriteTask,
}
