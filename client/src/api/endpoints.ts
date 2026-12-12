import { PAGE_SIZE } from '../config'
import type {
  Comment,
  Project,
  ProjectCreate,
  Task,
  TaskCreate,
  TaskFilters,
  TaskUpdate,
  TokenPair,
  User,
  UserCreate,
} from '../types'
import { authHttp, http } from './httpClient'

export interface Page {
  skip?: number
  limit?: number
}

const page = ({ skip = 0, limit = PAGE_SIZE }: Page = {}) => ({ skip, limit })

// ---------- Auth ----------
export const authApi = {
  /** OAuth2 password flow — השרת מצפה ל-form-urlencoded */
  async login(username: string, password: string) {
    const body = new URLSearchParams({ username, password })
    const { data } = await authHttp.post<TokenPair>('/auth/login', body)
    return data
  },
  me: () => http.get<User>('/auth/me').then((r) => r.data),
}

// ---------- Users ----------
export const usersApi = {
  list: (p?: Page) => http.get<User[]>('/users', { params: page(p) }).then((r) => r.data),
  get: (id: number) => http.get<User>(`/users/${id}`).then((r) => r.data),
  create: (user: UserCreate) => http.post<User>('/users', user).then((r) => r.data),
  remove: (id: number) => http.delete(`/users/${id}`).then((r) => r.data),
}

// ---------- Projects ----------
export const projectsApi = {
  list: (p?: Page) => http.get<Project[]>('/projects', { params: page(p) }).then((r) => r.data),
  get: (id: number) => http.get<Project>(`/projects/${id}`).then((r) => r.data),
  create: (project: ProjectCreate) => http.post<Project>('/projects', project).then((r) => r.data),
}

// ---------- Tasks ----------
export const tasksApi = {
  list: (filters: TaskFilters = {}, p?: Page) =>
    http.get<Task[]>('/tasks', { params: { ...filters, ...page(p) } }).then((r) => r.data),
  get: (id: number) => http.get<Task>(`/tasks/${id}`).then((r) => r.data),
  create: (task: TaskCreate) => http.post<Task>('/tasks', task).then((r) => r.data),
  update: (id: number, task: TaskUpdate) => http.put<Task>(`/tasks/${id}`, task).then((r) => r.data),
  remove: (id: number) => http.delete(`/tasks/${id}`).then((r) => r.data),
}

// ---------- Comments ----------
export const commentsApi = {
  list: (taskId: number, p?: Page) =>
    http.get<Comment[]>(`/tasks/${taskId}/comments`, { params: page(p) }).then((r) => r.data),
  create: (taskId: number, content: string) =>
    http.post<Comment>(`/tasks/${taskId}/comments`, { content }).then((r) => r.data),
}

/** מביא את כל העמודים (השרת מגביל ל-100 בבקשה) — לרשימות קטנות כמו בחירת פרויקט/משתמש */
export async function fetchAll<T>(fetchPage: (p: Page) => Promise<T[]>): Promise<T[]> {
  const limit = 100
  const all: T[] = []
  for (let skip = 0; ; skip += limit) {
    const items = await fetchPage({ skip, limit })
    all.push(...items)
    if (items.length < limit) return all
  }
}
