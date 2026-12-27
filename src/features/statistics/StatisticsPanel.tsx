import type { RefObject } from 'react'
import type { LibraryGame } from '../library/types/library'
import { getLibraryStatistics } from './libraryStatistics'
import './statistics.css'

const hoursFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
const countFormat = new Intl.NumberFormat('pt-BR')

export function StatisticsButton({ open }: { open: () => void }) {
  return (
    <button
      className="statistics-trigger"
      type="button"
      aria-label="Estatísticas"
      title="Estatísticas"
      aria-haspopup="dialog"
      onClick={open}
    >
      <i className="hn hn-analytics" aria-hidden="true" />
      <i className="hn hn-analytics-solid" aria-hidden="true" />
    </button>
  )
}

function Bar({ value, max }: { value: number; max: number }) {
  return (
    <span className="statistics-bar" aria-hidden="true">
      <span style={{ width: (max > 0 ? (value / max) * 100 : 0) + '%' }} />
    </span>
  )
}

export function StatisticsPanel({
  dialog,
  games,
}: {
  dialog: RefObject<HTMLDialogElement | null>
  games: readonly LibraryGame[]
}) {
  const stats = getLibraryStatistics(games)
  const maxStatus = Math.max(...stats.statuses.map(({ count }) => count))
  const maxHours = stats.mostPlayed[0]?.hours ?? 0
  const summary = [
    ['Total cadastrado', countFormat.format(stats.total)],
    ['Horas registradas', hoursFormat.format(stats.totalHours) + ' h'],
    ['Concluídos', countFormat.format(stats.completed)],
    ['Em 100%', countFormat.format(stats.complete)],
  ]
  const contentTypes = [
    ['Jogos', stats.byType.games],
    ['DLCs', stats.byType.dlcs],
    ['Demos', stats.byType.demos],
    ['Early Access', stats.byType.earlyAccess],
  ] as const

  return (
    <dialog
      ref={dialog}
      className="modal outline-none"
      aria-labelledby="statistics-heading"
    >
      <div className="statistics-panel font-pixelify-sans">
        <header>
          <h1 className="font-silkscreen" id="statistics-heading">
            Estatísticas
          </h1>
          <button
            type="button"
            aria-label="Fechar estatísticas"
            className="hn hn-window-close-solid text-red-600 cursor-pointer hover:text-red-800"
            onClick={() => dialog.current?.close()}
          />
        </header>
        <div className="statistics-content">
          <p>Toda a biblioteca</p>
          <dl className="statistics-summary">
            {summary.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className="font-silkscreen">{value}</dd>
              </div>
            ))}
          </dl>
          <section className="statistics-group">
            <h2 className="font-silkscreen">Por tipo</h2>
            <dl className="statistics-types">
              {contentTypes.map(([label, count]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd className="font-silkscreen">
                    {countFormat.format(count)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <div className="statistics-details">
            <section className="statistics-group">
              <h2 className="font-silkscreen">Por status</h2>
              <ul>
                {stats.statuses.map(({ label, count }) => (
                  <li key={label}>
                    <span>{label}</span>
                    <Bar value={count} max={maxStatus} />
                    <strong>{countFormat.format(count)}</strong>
                  </li>
                ))}
              </ul>
            </section>
            <section className="statistics-group">
              <h2 className="font-silkscreen">Mais jogados</h2>
              {stats.mostPlayed.length ? (
                <ol>
                  {stats.mostPlayed.map(({ game, hours }) => (
                    <li key={game.uid}>
                      <span
                        className="statistics-game-title"
                        title={game.title}
                      >
                        {game.title}
                      </span>
                      <Bar value={hours} max={maxHours} />
                      <strong>{hoursFormat.format(hours)} h</strong>
                    </li>
                  ))}
                </ol>
              ) : (
                <p>Nenhuma hora registrada.</p>
              )}
            </section>
          </div>
          <section className="statistics-group">
            <h2 className="font-silkscreen">Por nota</h2>
            <dl className="statistics-scores">
              {stats.scores.map(({ score, count }) => (
                <div key={score} className={'score-' + score}>
                  <dt className="font-silkscreen">{score}</dt>
                  <dd>{countFormat.format(count)}</dd>
                </div>
              ))}
              <div className="score-N/A">
                <dt className="font-silkscreen">Sem nota</dt>
                <dd>{countFormat.format(stats.noScore)}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </dialog>
  )
}
