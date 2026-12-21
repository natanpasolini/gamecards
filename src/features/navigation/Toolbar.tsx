import { StatisticsButton } from '../statistics/StatisticsPanel'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import './toolbarSearch.css'

type ToolbarActions = {
  openGuide: () => void
  openSettings: () => void
  openStatistics: () => void
}

export function Toolbar({
  openGuide,
  openStatistics,
  openSettings,
  filters,
  cardActions,
  filtering,
}: ToolbarActions & {
  cardActions: ReactNode
  filters: ReactNode
  filtering: boolean
}) {
  const [searchOpen, setSearchOpen] = useState(false)
  const search = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!searchOpen) return
    search.current?.querySelector('input')?.focus()

    function dismissOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !search.current?.contains(event.target)
      )
        setSearchOpen(false)
    }

    document.addEventListener('pointerdown', dismissOutside)
    return () => document.removeEventListener('pointerdown', dismissOutside)
  }, [searchOpen])

  return (
    <nav aria-label="Ferramentas">
      <div className="flex flex-col md:flex-row justify-between items-center p-4 gap-6 w-full sticky top-0 bg-neutral-800 z-10 box-shadow border border-neutral-700">
        <div className="hidden md:flex justify-start items-center gap-[15px] flex-1">
          <button
            type="button"
            aria-label="Guia do Usuário"
            className="flex items-center justify-center rounded-full w-[36px] h-[36px] hover:bg-neutral-700 cursor-pointer group"
            onClick={openGuide}
          >
            <i className="inline-block absolute opacity-100 hn hn-question text-white text-[24px] transition duration-300 group-hover:opacity-0"></i>
            <i className="inline-block absolute opacity-0 hn hn-question-solid text-white text-[24px] transition duration-300 group-hover:opacity-100"></i>
          </button>
          <StatisticsButton open={openStatistics} />
        </div>
        {cardActions}
        <div className="flex flex-row justify-end gap-[15px] flex-1">
          <div
            className="toolbar-search"
            ref={search}
            onKeyDown={(event) => {
              if (searchOpen && event.key === 'Escape') {
                event.stopPropagation()
                setSearchOpen(false)
                trigger.current?.focus()
              }
            }}
          >
            <button
              type="button"
              ref={trigger}
              className="toolbar-search-trigger flex items-center justify-center rounded-full w-[36px] h-[36px] hover:bg-neutral-700 cursor-pointer"
              aria-label={
                filtering
                  ? 'Buscar e filtrar jogos (filtros ativos)'
                  : 'Buscar e filtrar jogos'
              }
              aria-expanded={searchOpen}
              aria-controls="toolbar-search-panel"
              onClick={() => setSearchOpen((open) => !open)}
            >
              <span className="toolbar-search-icon" aria-hidden="true">
                <i className="hn hn-search" />
                <i className="hn hn-search-solid" />
              </span>
              {filtering && (
                <span className="toolbar-search-active" aria-hidden="true" />
              )}
            </button>
            <div
              className="toolbar-search-panel"
              id="toolbar-search-panel"
              role="group"
              aria-labelledby="toolbar-search-heading"
              hidden={!searchOpen}
            >
              <h2 id="toolbar-search-heading" className="font-silkscreen">
                Buscar e filtrar
              </h2>
              {filters}
            </div>
          </div>
          <button
            type="button"
            aria-label="Configurações"
            className="hidden md:flex items-center justify-center relative rounded-full w-[36px] h-[36px] hover:bg-neutral-700 cursor-pointer group"
            onClick={openSettings}
          >
            <i className="inline-block absolute opacity-100 hn hn-cog text-white text-[24px] transition duration-300 group-hover:opacity-0 group-hover:-rotate-90"></i>
            <i className="inline-block absolute opacity-0 hn hn-cog-solid text-white text-[24px] transition duration-300 group-hover:opacity-100 group-hover:-rotate-90"></i>
          </button>
        </div>
      </div>
    </nav>
  )
}
