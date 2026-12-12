import type { TaskPriority, TaskStatus } from '../types'

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'לביצוע',
  in_progress: 'בתהליך',
  done: 'הושלם',
}

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'נמוכה',
  medium: 'בינונית',
  high: 'גבוהה',
}

export const STATUSES = Object.keys(STATUS_LABELS) as TaskStatus[]
export const PRIORITIES = Object.keys(PRIORITY_LABELS) as TaskPriority[]
