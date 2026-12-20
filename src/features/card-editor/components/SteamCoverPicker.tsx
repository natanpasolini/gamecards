import { useEffect, useRef, useState } from 'react'
import { searchSteamCovers, type SteamCover } from '../steamCovers'

type SearchResult =
  { status: 'loading' | 'error' } | { status: 'ready'; covers: SteamCover[] }

export function SteamCoverPicker({
  query,
  close,
  select,
}: {
  query: string
  close: () => void
  select: (url: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [result, setResult] = useState<SearchResult>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    searchSteamCovers(query, controller.signal)
      .then((covers) => {
        if (!controller.signal.aborted) setResult({ status: 'ready', covers })
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ status: 'error' })
      })
    return () => controller.abort()
  }, [query, attempt])

  const covers = result.status === 'ready' ? result.covers : []
  return (
    <dialog
      ref={dialog}
      className="modal outline-none"
      id="modalSteamImages"
      aria-label="Capas do Steam"
      onClose={close}
    >
      <div className="modal-box flex flex-col bg-neutral-800 border border-neutral-700 relative gap-2 h-[400px]">
        <button
          type="button"
          aria-label="Fechar busca"
          className="hn hn-window-close-solid text-red-600 absolute top-2 right-2 hover:text-red-800 cursor-pointer"
          onClick={close}
        />
        <h1 className="font-silkscreen text-lg">{query}</h1>
        <span className="w-full h-[2px] bg-neutral-500 rounded-full" />
        <div
          className={`grid ${covers.length ? 'grid-cols-2' : ''} gap-4 p-2 overflow-y-scroll flex-1 outline-none`}
        >
          {result.status === 'loading' && (
            <p role="status" className="font-silkscreen text-md">
              Carregando...
            </p>
          )}
          {result.status === 'error' && (
            <div className="font-silkscreen text-sm">
              <p role="alert">Não foi possível consultar a Steam.</p>
              <button
                type="button"
                className="btn mt-2"
                onClick={() => {
                  setResult({ status: 'loading' })
                  setAttempt((value) => value + 1)
                }}
              >
                Tentar novamente
              </button>
            </div>
          )}
          {result.status === 'ready' && !covers.length && (
            <p role="status" className="font-silkscreen text-sm">
              Nenhum resultado encontrado para {query}.
            </p>
          )}
          {covers.map((cover) => (
            <button
              key={cover.id}
              type="button"
              className="flex flex-col justify-center items-center p-2 gap-2 rounded transition duration-300 hover:bg-neutral-700 cursor-pointer"
              onClick={() => select(cover.url)}
            >
              <img src={cover.url} alt="" className="select-none" />
              <span className="font-silkscreen text-sm line-clamp-2">
                {cover.name}
              </span>
            </button>
          ))}
        </div>
        <span className="w-full h-[2px] bg-neutral-500 rounded-full" />
      </div>
    </dialog>
  )
}
