import type { ReactNode } from 'react'

interface Props {
  code: number
  title: string
  message: ReactNode
  tone?: 'primary' | 'danger' | 'warning'
  actions?: ReactNode
}

export function StatusPage({ code, title, message, tone = 'primary', actions }: Props) {
  return (
    <section className="status-page">
      <div className={`status-page__code status-page__code--${tone}`}>{code}</div>
      <h1>{title}</h1>
      <p>{message}</p>
      {actions && <div className="btn-row">{actions}</div>}
    </section>
  )
}
