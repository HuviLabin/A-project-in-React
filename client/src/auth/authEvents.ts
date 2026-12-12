// ערוץ אירועים קטן בין שכבת ה-API (שאינה קומפוננטת React)
// לבין ה-AuthProvider — כך axios יכול לבקש ניתוק בלי לייבא את React Router.

export type LogoutReason = 'manual' | 'expired' | 'idle'

type Listener = (reason: LogoutReason) => void

const listeners = new Set<Listener>()

export const authEvents = {
  onSessionEnded(listener: Listener) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  emitSessionEnded(reason: LogoutReason) {
    listeners.forEach((listener) => listener(reason))
  },
}
