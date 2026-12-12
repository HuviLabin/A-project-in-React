// טיפוסים שתואמים את ה-schemas של שרת ה-FastAPI (server/schemas.py)

export type Role = 'admin' | 'secretary' | 'developer'
export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface User {
  id: number
  name: string
  email: string
  role: Role
  is_active: boolean
  created_at: string
  username: string
}

export interface UserCreate {
  name: string
  email: string
  role: Role
  is_active: boolean
  username: string
  password: string
}

export interface Project {
  id: number
  name: string
  description: string | null
  created_at: string
}

export interface ProjectCreate {
  name: string
  description?: string | null
}

export interface Task {
  id: number
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  user_id: number | null
  project_id: number | null
  created_at: string
  due_date: string
  estimated_hours: number
}

export interface TaskCreate {
  title: string
  description?: string | null
  status: TaskStatus
  priority: TaskPriority
  user_id?: number | null
  project_id?: number | null
  due_date: string
  estimated_hours: number
}

export type TaskUpdate = Partial<TaskCreate>

export interface TaskFilters {
  status_filter?: TaskStatus
  priority?: TaskPriority
  user_id?: number
  project_id?: number
}

export interface Comment {
  id: number
  content: string
  task_id: number
  user_id: number
  created_at: string
}

export interface TokenPair {
  access_token: string
  refresh_token: string
  token_type: string
}

/** ה-claims שהשרת שם בטוקן הגישה (server/security.py) */
export interface AccessTokenClaims {
  sub: string
  role: Role
  username: string
  name: string
  type: 'access'
  exp: number
  iat: number
}

/** המשתמש המחובר כפי שמפוענח מהטוקן */
export interface AuthUser {
  id: number
  role: Role
  username: string
  name: string
}
