import { useEffect, useRef, useState } from 'react'
import './libraryPagination.css'

const dotSize = 12
const dotGap = 16

export function LibraryPagination({
  page,
  totalPages,
  onChange,
}: {
  page: number
  totalPages: number
  onChange: (page: number) => void
}) {
  const container = useRef<HTMLElement>(null)
  const [showDots, setShowDots] = useState(false)

  useEffect(() => {
    const element = container.current
    if (!element) return
    const desktop = window.matchMedia('(min-width: 768px)')
    const dotsWidth = totalPages * dotSize + (totalPages - 1) * dotGap
    const update = () =>
      setShowDots(desktop.matches && dotsWidth <= element.clientWidth)

    const observer = new ResizeObserver(update)
    observer.observe(element)
    desktop.addEventListener('change', update)
    update()
    return () => {
      observer.disconnect()
      desktop.removeEventListener('change', update)
    }
  }, [totalPages])

  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)
  return (
    <nav
      ref={container}
      id="gamelistPages"
      className="library-pagination"
      aria-label="Páginas da biblioteca"
    >
      {showDots ? (
        <div className="library-page-dots" style={{ gap: dotGap }}>
          {pages.map((number) => (
            <button
              key={number}
              type="button"
              className="library-page-dot"
              style={{ width: dotSize, height: dotSize }}
              aria-label={'Página ' + number}
              aria-current={number === page ? 'page' : undefined}
              onClick={() => onChange(number)}
            />
          ))}
        </div>
      ) : (
        <div className="library-page-controls">
          <button
            type="button"
            aria-label="Página anterior"
            disabled={page === 1}
            onClick={() => onChange(page - 1)}
          >
            <i className="hn hn-chevron-left" aria-hidden="true" />
          </button>
          <select
            aria-label="Ir para a página"
            className="font-silkscreen"
            value={page}
            onChange={(event) => onChange(Number(event.target.value))}
          >
            {pages.map((number) => (
              <option key={number} value={number}>
                Página {number} de {totalPages}
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-label="Próxima página"
            disabled={page === totalPages}
            onClick={() => onChange(page + 1)}
          >
            <i className="hn hn-chevron-right" aria-hidden="true" />
          </button>
        </div>
      )}
    </nav>
  )
}
