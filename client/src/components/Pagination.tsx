interface Props {
  page: number
  hasNext: boolean
  onChange: (page: number) => void
}

export function Pagination({ page, hasNext, onChange }: Props) {
  if (page === 1 && !hasNext) return null
  return (
    <div className="pagination">
      <button className="btn btn--sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        → הקודם
      </button>
      <span className="muted">עמוד {page}</span>
      <button className="btn btn--sm" disabled={!hasNext} onClick={() => onChange(page + 1)}>
        הבא ←
      </button>
    </div>
  )
}
