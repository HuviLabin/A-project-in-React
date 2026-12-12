// ערוץ אירועים קטן בין שכבת ה-API (שאינה קומפוננטת React)
// לבין ה-AuthProvider — כך axios יכול לבקש ניתוק בלי לייבא את React Router.

export type LogoutReason = 'manual' | 'expired' | 'idle'

type Listener = (reason: LogoutReason) => void

const sessionEndedListeners = new Set<Listener>()
const tokensRefreshedListeners = new Set<() => void>()

function subscribe<T>(set: Set<T>, listener: T) {
  set.add(listener)
  return () => {
    set.delete(listener)
  }
}

export const authEvents = {
  onSessionEnded: (listener: Listener) => subscribe(sessionEndedListeners, listener),
  emitSessionEnded(reason: LogoutReason) {
    sessionEndedListeners.forEach((listener) => listener(reason))
  },

  /** נקרא אחרי רענון טוקן — כדי לעדכן את פרטי המשתמש (למשל אם התפקיד השתנה) */
  onTokensRefreshed: (listener: () => void) => subscribe(tokensRefreshedListeners, listener),
  emitTokensRefreshed() {
    tokensRefreshedListeners.forEach((listener) => listener())
  },
}
