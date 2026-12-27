import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  gameStatuses,
  type CardSelectionMode,
  type LibraryActions,
  type LibraryGame,
} from '../types/library'
import {
  getLibraryPage,
  type CardTypeFilter,
} from '../utils/getLibraryPage'
import { GameCard } from './GameCard'
import { LibraryPagination } from './LibraryPagination'
import { NewGameCard } from './NewGameCard'
import './cardActions.css'

function LibraryFilter({
  label,
  all,
  options,
  value,
  change,
}: {
  label: string
  all: string
  options: readonly (readonly [string, string])[]
  value: string
  change: (value: string) => void
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(event) => change(event.target.value)}>
        <option value="">{all}</option>
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}

const contentTypeOptions: readonly (readonly [CardTypeFilter, string])[] = [
  ['game', 'Jogos'],
  ['dlc', 'DLCs'],
  ['demo', 'Demos'],
  ['earlyAccess', 'Early Access'],
]

const emptyFilters: {
  name: string
  year: string
  score: string
  status: string
  completion: string
  types: CardTypeFilter[]
} = {
  name: '',
  year: '',
  score: '',
  status: '',
  completion: '',
  types: [],
}

export function Library({
  games,
  pageSize,
  actions,
  renderToolbar,
}: {
  games: LibraryGame[]
  pageSize: number
  actions: LibraryActions
  renderToolbar: (
    filters: ReactNode,
    filtering: boolean,
    cardActions: ReactNode,
  ) => ReactNode
}) {
  const grid = useRef<HTMLDivElement>(null)
  const [filters, setFilters] = useState(emptyFilters)
  const { name, year, score, status, completion, types } = filters
  const filtering = Boolean(
    name.trim() || year || score || status || completion || types.length > 0,
  )
  const [page, setPage] = useState(1)
  const [selectionMode, setSelectionMode] = useState<CardSelectionMode>('view')
  const years = [...new Set(games.map((game) => String(game.year)))].sort(
    (a, b) => Number(b) - Number(a),
  )
  const scores = [...new Set(games.map((game) => game.score))].sort().reverse()
  const result = getLibraryPage(games, year, score, page, pageSize, filters)
  const currentPage = Math.min(page, Math.max(1, result.totalPages))

  function updateFilters(next: typeof filters) {
    setFilters(next)
    setPage(1)
    setSelectionMode('view')
  }

  useEffect(() => {
    const timers: number[] = []
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, index) => {
            observer.unobserve(entry.target)
            timers.push(
              window.setTimeout(
                () => entry.target.classList.add('card-visible'),
                index * 200,
              ),
            )
          })
      },
      { threshold: 0.1, rootMargin: '100px' },
    )
    grid.current
      ?.querySelectorAll('.card-hidden')
      .forEach((card) => observer.observe(card))
    return () => {
      observer.disconnect()
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [games, filters, currentPage, pageSize])

  return (
    <>
      {renderToolbar(
        <>
          <label className="library-search-name">
            Nome do jogo
            <input
              type="search"
              placeholder="Buscar por nome…"
              value={name}
              onChange={(event) =>
                updateFilters({ ...filters, name: event.target.value })
              }
            />
          </label>
          <div className="library-search-filters">
            <LibraryFilter
              label="Ano"
              all="Todos"
              value={year}
              options={years.map((value) => [value, value])}
              change={(value) => updateFilters({ ...filters, year: value })}
            />
            <LibraryFilter
              label="Nota"
              all="Todas"
              value={score}
              options={scores.map((value) => [value, value])}
              change={(value) => updateFilters({ ...filters, score: value })}
            />
            <LibraryFilter
              label="Status"
              all="Todos"
              value={status}
              options={[
                ['none', 'Sem status'],
                ...Object.entries(gameStatuses),
              ]}
              change={(value) => updateFilters({ ...filters, status: value })}
            />
            <LibraryFilter
              label="Conclusão"
              all="Todas"
              value={completion}
              options={[
                ['complete', '100%'],
                ['incomplete', 'Abaixo de 100%'],
              ]}
              change={(value) =>
                updateFilters({ ...filters, completion: value })
              }
            />
          </div>
          <fieldset className="library-search-types">
            <legend>Tipo</legend>
            <div>
              {contentTypeOptions.map(([key, label]) => (
                <label key={key} className="library-search-checkbox">
                  <input
                    type="checkbox"
                    checked={types.includes(key)}
                    onChange={(event) => {
                      const nextTypes = event.target.checked
                        ? [...types, key]
                        : types.filter((item) => item !== key)
                      updateFilters({ ...filters, types: nextTypes })
                    }}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <button
            className="library-search-clear btn gamecard-bg-basic gamecard-border-basic font-silkscreen"
            type="button"
            disabled={!filtering && !name}
            onClick={() => updateFilters(emptyFilters)}
          >
            Limpar filtros
          </button>
        </>,
        filtering,
        <div
          className="library-actions"
          role="group"
          aria-label="Ações dos cards"
          onKeyDown={(event) => {
            if (event.key === 'Escape') setSelectionMode('view')
          }}
        >
          <button
            type="button"
            className="library-action-icon"
            aria-label="Criar card"
            title="Criar card"
            onClick={() => {
              setSelectionMode('view')
              actions.create()
            }}
          >
            <i className="hn hn-plus" aria-hidden="true" />
            <i className="hn hn-plus-solid" aria-hidden="true" />
          </button>
          {(
            [
              ['delete', 'trash', 'Excluir cards'],
              ['edit', 'pencil', 'Editar cards'],
            ] as const
          ).map(([mode, icon, label]) => (
            <button
              key={mode}
              type="button"
              className="library-action-icon"
              data-action={mode}
              aria-label={label}
              title={label}
              disabled={!result.games.length}
              aria-pressed={selectionMode === mode}
              onClick={() =>
                setSelectionMode((current) =>
                  current === mode ? 'view' : mode,
                )
              }
            >
              <i className={'hn hn-' + icon} aria-hidden="true" />
              <i className={'hn hn-' + icon + '-solid'} aria-hidden="true" />
            </button>
          ))}
        </div>,
      )}
      <section
        aria-label="Biblioteca"
        className="flex flex-col w-full gap-8 justify-start items-center py-10 bg-stone-900"
        style={{ minHeight: '100vh' }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && selectionMode !== 'view')
            setSelectionMode('view')
        }}
      >
        <p className="library-selection-hint font-pixelify-sans" role="status">
          {selectionMode === 'edit' && 'Selecione o card que quer editar.'}
          {selectionMode === 'delete' && 'Selecione o card que quer excluir.'}
        </p>
        {filtering && result.totalPages === 0 && (
          <p role="status" className="font-pixelify-sans">
            Nenhum jogo encontrado.
          </p>
        )}
        <div
          ref={grid}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full max-w-[1300px] justify-items-center"
          id="gamelist"
          data-selection-mode={selectionMode}
        >
          {games.length === 0 && <NewGameCard onCreate={actions.create} />}
          {result.games.map((game, index) => (
            <GameCard
              key={JSON.stringify([game.uid, index])}
              game={game}
              selectionMode={selectionMode}
              onSelect={(selected) => {
                if (selectionMode === 'edit') {
                  setSelectionMode('view')
                  actions.edit(selected.uid)
                } else if (
                  selectionMode === 'delete' &&
                  window.confirm(
                    `Excluir o card “${selected.title}” da biblioteca?`,
                  )
                ) {
                  setSelectionMode('view')
                  actions.remove(selected.uid)
                }
              }}
            />
          ))}
        </div>
        <LibraryPagination
          page={currentPage}
          totalPages={result.totalPages}
          onChange={setPage}
        />
      </section>
    </>
  )
}
