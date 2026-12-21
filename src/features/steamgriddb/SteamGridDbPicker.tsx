import { useEffect, useRef, useState } from 'react'
import {
  listGridCovers,
  searchGridGames,
  type GridCover,
  type GridFormat,
  type GridGame,
} from './steamGridDb'
import './steamGridDb.css'

export function SteamGridDbPicker({
  query,
  apiKey,
  close,
  select,
}: {
  query: string
  apiKey: string
  close: () => void
  select: (url: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState(query)
  const [search, setSearch] = useState({ name: query.trim() })
  const [game, setGame] = useState<GridGame | null>(null)
  const [games, setGames] = useState<GridGame[]>([])
  const [covers, setCovers] = useState<GridCover[]>([])
  const [format, setFormat] = useState<GridFormat>('wide')
  const [selected, setSelected] = useState<GridCover | null>(null)
  const [loading, setLoading] = useState(Boolean(query.trim() && apiKey))
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  useEffect(() => {
    if (!apiKey || !search.name) return
    const controller = new AbortController()
    const work = game
      ? listGridCovers(game.id, format, apiKey, controller.signal).then(
          (items) => {
            if (!controller.signal.aborted) setCovers(items)
          },
        )
      : searchGridGames(search.name, apiKey, controller.signal).then(
          (items) => {
            if (!controller.signal.aborted) setGames(items)
          },
        )
    void work
      .catch((reason: unknown) => {
        if (!controller.signal.aborted)
          setError(
            reason instanceof Error && reason.name === 'Error'
              ? reason.message
              : 'A consulta falhou. Tente novamente.',
          )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [apiKey, attempt, format, game, search])

  function startLoad() {
    setSelected(null)
    setCovers([])
    setLoading(true)
    setError('')
  }

  return (
    <dialog
      ref={dialog}
      className="modal outline-none"
      aria-labelledby="steamgriddb-picker-heading"
      onClose={close}
    >
      <div className="steamgriddb-picker bg-neutral-800 border border-neutral-700 rounded-lg">
        <div className="steamgriddb-heading">
          <h2 id="steamgriddb-picker-heading" className="font-silkscreen">
            Capas · SteamGridDB
          </h2>
          <button
            type="button"
            className="hn hn-window-close-solid text-red-600 cursor-pointer"
            aria-label="Fechar busca"
            onClick={close}
          />
        </div>
        <div
          className="steamgriddb-picker-content font-pixelify-sans"
          aria-busy={loading}
        >
          {!apiKey ? (
            <p>
              Adicione sua chave em Configurações → Integrações para buscar
              capas.
            </p>
          ) : (
            <>
              <form
                className="steamgriddb-row"
                onSubmit={(event) => {
                  event.preventDefault()
                  if (!name.trim()) return
                  startLoad()
                  setGame(null)
                  setGames([])
                  setSearch({ name: name.trim() })
                }}
              >
                <label>
                  Nome do jogo
                  <input
                    type="search"
                    value={name}
                    maxLength={120}
                    onChange={(event) => setName(event.target.value)}
                  />
                </label>
                <button
                  type="submit"
                  className="btn gamecard-bg-basic gamecard-border-basic font-silkscreen"
                  disabled={!name.trim()}
                >
                  Buscar
                </button>
              </form>
              {game && (
                <div className="steamgriddb-row">
                  <div>
                    <p className="font-silkscreen">{game.name}</p>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        startLoad()
                        setGame(null)
                      }}
                    >
                      Trocar jogo
                    </button>
                  </div>
                  <label>
                    Formato
                    <select
                      value={format}
                      onChange={(event) => {
                        startLoad()
                        setFormat(
                          event.target.value === 'tall' ? 'tall' : 'wide',
                        )
                      }}
                    >
                      <option value="wide">Horizontais</option>
                      <option value="tall">Verticais</option>
                    </select>
                  </label>
                </div>
              )}
              {loading && <p role="status">Carregando…</p>}
              {!loading && error && (
                <div role="alert">
                  <p>{error}</p>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      startLoad()
                      setAttempt((value) => value + 1)
                    }}
                  >
                    Tentar novamente
                  </button>
                </div>
              )}
              {!loading &&
                !error &&
                search.name &&
                (game ? (
                  covers.length ? (
                    <div className="steamgriddb-arts">
                      {covers.map((cover, index) => (
                        <button
                          type="button"
                          key={cover.id}
                          className="steamgriddb-art"
                          aria-pressed={selected?.id === cover.id}
                          aria-label={'Selecionar capa ' + (index + 1)}
                          onClick={() => setSelected(cover)}
                        >
                          <img
                            src={cover.thumb}
                            alt=""
                            loading="lazy"
                            referrerPolicy="no-referrer"
                          />
                          {cover.width && cover.height ? (
                            <span>
                              {cover.width} × {cover.height}
                            </span>
                          ) : null}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p>Nenhuma capa neste formato.</p>
                  )
                ) : games.length ? (
                  <div
                    className="steamgriddb-games"
                    aria-label="Jogos encontrados"
                  >
                    {games.map((result) => (
                      <button
                        type="button"
                        key={result.id}
                        className="btn"
                        onClick={() => {
                          startLoad()
                          setGame(result)
                        }}
                      >
                        {result.name}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p>Nenhum jogo encontrado.</p>
                ))}
            </>
          )}
        </div>
        <div className="steamgriddb-footer">
          <button type="button" className="btn font-silkscreen" onClick={close}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn gamecard-bg-basic gamecard-border-basic font-silkscreen"
            disabled={!selected}
            onClick={() => {
              if (selected) select(selected.url)
            }}
          >
            Usar na prévia
          </button>
        </div>
      </div>
    </dialog>
  )
}
