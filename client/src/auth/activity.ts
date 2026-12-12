// מעקב אחר זמן הפעילות האחרון של המשתמש.
// נשמר ב-localStorage כך שכל הטאבים הפתוחים חולקים אותו טיימר.

const ACTIVITY_KEY = 'tm.lastActivity'

export function markActivity() {
  localStorage.setItem(ACTIVITY_KEY, String(Date.now()))
}

export function getLastActivity(): number {
  return Number(localStorage.getItem(ACTIVITY_KEY)) || 0
}

export function clearActivity() {
  localStorage.removeItem(ACTIVITY_KEY)
}

/** האם עבר יותר מ-timeoutMs מאז הפעילות האחרונה (למשל דפדפן שנסגר ונפתח אחרי שעה) */
export function isIdleExpired(timeoutMs: number): boolean {
  const last = getLastActivity()
  return last > 0 && Date.now() - last > timeoutMs
}
