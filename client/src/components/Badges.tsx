import { ROLE_LABELS } from '../auth/permissions'
import type { Role, TaskPriority, TaskStatus } from '../types'
import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/labels'

export const RoleBadge = ({ role }: { role: Role }) => (
  <span className={`badge badge--${role}`}>{ROLE_LABELS[role] ?? role}</span>
)

export const StatusBadge = ({ status }: { status: TaskStatus }) => (
  <span className={`badge badge--${status}`}>{STATUS_LABELS[status] ?? status}</span>
)

export const PriorityBadge = ({ priority }: { priority: TaskPriority }) => (
  <span className={`badge badge--${priority}`}>{PRIORITY_LABELS[priority] ?? priority}</span>
)
