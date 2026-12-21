import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type {
  CardSelectionMode,
  LibraryActions,
  LibraryGame,
} from '../types/library'
import { getLibraryPage } from '../utils/getLibraryPage'
import { GameCard } from './GameCard'
import { NewGameCard } from './NewGameCard'
import './cardActions.css'

const pageClass =
  'rounded-full w-[12px] h-[12px] bg-neutral-700 transition duration-300 cursor-pointer hover:bg-neutral-600'

function LibraryFilter({
  id,
  label,
  all,
  options,
  value,
  change,
}: {
  id: string
  label: string
  all: string
  options: string[]
  value: string
  change: (value: string) => void
}) {
  return (
    <div className="flex items-center rounded text-white relative w-[100px]">
      <select
        id={id}
        aria-label={label}
        value={value}
        onChange={(event) => change(event.target.value)}
        className="disabled:opacity-20 peer z-1 pl-2 border rounded border-white appearance-none bg-transparent outline-none cursor-pointer w-full font-silkscreen"
      >
        <option value="" disabled>
          {label}
        </option>
        <option value="all">{all}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <i className="hn hn-chevron-up absolute select-none z-0 right-3 text-[12px] peer-disabled:opacity-20 peer-focus:rotate-180 transform transition" />
    </div>
  )
}

export function Library({
  games,
  pageSize,
  actions,
  renderToolbar,
  refreshed,
}: {
  games: LibraryGame[]
  pageSize: number
  actions: LibraryActions
  renderToolbar: (filters: ReactNode) => ReactNode
  refreshed: boolean
}) {
  const grid = useRef<HTMLDivElement>(null)
  const [year, setYear] = useState('')
  const [score, setScore] = useState('')
  const [page, setPage] = useState(1)
  const [selectionMode, setSelectionMode] = useState<CardSelectionMode>('view')
  const years = [...new Set(games.map((game) => String(game.year)))].sort(
    (a, b) => Number(b) - Number(a),
  )
  const scores = [...new Set(games.map((game) => game.score))].sort().reverse()
  const result = getLibraryPage(
    games,
    year === 'all' ? '' : year,
    score === 'all' ? '' : score,
    page,
    pageSize,
  )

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
  }, [year, score, page])

  return (
    <>
      {renderToolbar(
        <>
          <LibraryFilter
            id="year-filter"
            label="Ano"
            all="Todos"
            options={years}
            value={year}
            change={(value) => {
              setYear(value)
              setPage(1)
              setSelectionMode('view')
            }}
          />
          <LibraryFilter
            id="score-filter"
            label={refreshed ? 'NOTA' : 'Nota'}
            all="Todas"
            options={scores}
            value={score}
            change={(value) => {
              setScore(value)
              setPage(1)
              setSelectionMode('view')
            }}
          />
        </>,
      )}
      <section
        className="flex flex-col w-full gap-8 justify-start items-center py-10 bg-stone-900"
        style={{ minHeight: '100vh' }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && selectionMode !== 'view')
            setSelectionMode('view')
        }}
      >
        <div className="library-heading">
          <h2 className="font-silkscreen">Biblioteca</h2>
          <div
            className="library-actions font-silkscreen"
            role="group"
            aria-label="Ações da biblioteca"
          >
            <button
              type="button"
              className="btn library-action-icon"
              data-action="delete"
              aria-label="Excluir cards"
              title="Excluir cards"
              disabled={!result.games.length}
              aria-pressed={selectionMode === 'delete'}
              onClick={() =>
                setSelectionMode((current) =>
                  current === 'delete' ? 'view' : 'delete',
                )
              }
            >
              <i className="hn hn-trash-solid" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn library-action-icon"
              data-action="edit"
              aria-label="Editar cards"
              title="Editar cards"
              disabled={!result.games.length}
              aria-pressed={selectionMode === 'edit'}
              onClick={() =>
                setSelectionMode((current) =>
                  current === 'edit' ? 'view' : 'edit',
                )
              }
            >
              <i className="hn hn-pencil-solid" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn gamecard-bg-basic gamecard-border-basic"
              onClick={() => {
                setSelectionMode('view')
                actions.create()
              }}
            >
              <span aria-hidden="true">+</span> Novo jogo
            </button>
          </div>
          <p
            className="library-selection-hint font-pixelify-sans"
            role="status"
          >
            {selectionMode === 'edit' && 'Selecione o card que quer editar.'}
            {selectionMode === 'delete' && 'Selecione o card que quer excluir.'}
          </p>
        </div>
        <div
          ref={grid}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full max-w-[1300px] justify-items-center"
          id="gamelist"
          data-selection-mode={selectionMode}
        >
          {games.length === 0 && <NewGameCard onCreate={actions.create} />}
          {result.games.map((game, index) => (
            <GameCard
              key={JSON.stringify([year, score, page, game.uid, index])}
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
        <div
          className="flex flex-row justify-center items-center gap-4"
          id="gamelistPages"
        >
          {Array.from({ length: result.totalPages }, (_, index) => {
            const number = index + 1
            return (
              <button
                type="button"
                key={number}
                data-pageid={number}
                aria-label={'Página ' + number}
                aria-current={number === page ? 'page' : undefined}
                className={pageClass + (number === page ? ' bg-white' : '')}
                onClick={() => setPage(number)}
              />
            )
          })}
        </div>
      </section>
    </>
  )
}
