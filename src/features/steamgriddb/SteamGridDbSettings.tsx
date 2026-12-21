import { useEffect, useRef, useState, type RefObject } from 'react'
import { searchGridGames, steamGridDbKeyUrl } from './steamGridDb'
import { SteamGridDbLogo } from './SteamGridDbLogo'
import './steamGridDb.css'

export function SteamGridDbSettings({
  settingsDialog,
  apiKey,
  remember,
  save,
}: {
  settingsDialog: RefObject<HTMLDialogElement | null>
  apiKey: string
  remember: boolean
  save: (key: string, remember: boolean) => void
}) {
  const [draft, setDraft] = useState(apiKey)
  const [persist, setPersist] = useState(remember)
  const [message, setMessage] = useState('')
  const [testing, setTesting] = useState(false)
  const check = useRef<AbortController | null>(null)
  const help = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const modal = settingsDialog.current
    const clearMessage = () => setMessage('')
    modal?.addEventListener('close', clearMessage)
    return () => modal?.removeEventListener('close', clearMessage)
  }, [settingsDialog])

  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 5000)
    return () => window.clearTimeout(timer)
  }, [message])

  useEffect(() => {
    const key = draft.trim()
    if (!key || (key === apiKey && persist === remember)) return

    const controller = new AbortController()
    check.current = controller
    const timer = window.setTimeout(() => {
      setTesting(true)
      setMessage('')
      void searchGridGames('Portal', key, controller.signal)
        .then(() => {
          if (controller.signal.aborted) return
          setTesting(false)
          save(key, persist)
          if (settingsDialog.current?.open)
            setMessage('Chave validada e salva.')
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted && settingsDialog.current?.open)
            setMessage(
              error instanceof Error
                ? error.message
                : 'Não foi possível validar a chave.',
            )
        })
        .finally(() => {
          if (check.current === controller) {
            check.current = null
            setTesting(false)
          }
        })
    }, 600)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
      if (check.current === controller) check.current = null
    }
  }, [apiKey, draft, persist, remember, save, settingsDialog])

  function remove() {
    check.current?.abort()
    setTesting(false)
    try {
      save('', false)
      setDraft('')
      setPersist(false)
      setMessage('')
      help.current?.close()
    } catch {
      setMessage('Não foi possível remover a chave do navegador.')
      help.current?.close()
    }
  }

  return (
    <>
      <div className="steamgriddb-settings font-pixelify-sans">
        <div className="steamgriddb-setting-line">
          <button
            type="button"
            className="settings-row settings-link steamgriddb-help-trigger"
            aria-haspopup="dialog"
            onClick={() => help.current?.showModal()}
          >
            <SteamGridDbLogo />
            <span className="settings-row-text">
              <span className="steamgriddb-setting-title font-silkscreen">
                SteamGridDB
              </span>
              <span>Como obter a chave gratuita.</span>
            </span>
            <span className="steamgriddb-help-icon" aria-hidden="true">
              <i className="hn hn-question" />
              <i className="hn hn-question-solid" />
            </span>
          </button>
          <div className="steamgriddb-key-form">
            <input
              type="password"
              aria-label="Chave de API do SteamGridDB"
              placeholder="Chave de API"
              value={draft}
              autoComplete="off"
              onChange={(event) => {
                check.current?.abort()
                setTesting(false)
                setDraft(event.target.value)
                setMessage('')
              }}
            />
          </div>
        </div>
        {(testing || message) && (
          <p role="status">{testing ? 'Testando a chave…' : message}</p>
        )}
      </div>
      <dialog
        ref={help}
        className="modal outline-none"
        aria-labelledby="steamgriddb-help-heading"
      >
        <div className="modal-box steamgriddb-help bg-neutral-800 border border-neutral-700 font-pixelify-sans">
          <div className="steamgriddb-heading">
            <h2 id="steamgriddb-help-heading" className="font-silkscreen">
              Chave do SteamGridDB
            </h2>
            <button
              type="button"
              className="hn hn-window-close-solid text-red-600 cursor-pointer"
              aria-label="Fechar ajuda"
              onClick={() => help.current?.close()}
            />
          </div>
          <ol>
            <li>Entre na sua conta do SteamGridDB.</li>
            <li>Abra a página de API e gere uma chave gratuita.</li>
            <li>
              Cole a chave em Configurações → Integrações. A validação e o
              salvamento são automáticos.
            </li>
          </ol>
          <small>
            A busca encaminha a chave ao SteamGridDB pelo servidor do Gamecards.
            A chave fica fora dos backups.
          </small>
          <label className="steamgriddb-check">
            <input
              type="checkbox"
              checked={persist}
              disabled={testing}
              onChange={(event) => setPersist(event.target.checked)}
            />
            Lembrar neste navegador ao salvar
          </label>
          <div className="steamgriddb-footer">
            {apiKey && (
              <button
                type="button"
                className="btn font-silkscreen"
                onClick={remove}
              >
                Remover chave
              </button>
            )}
            <a
              className="btn gamecard-bg-basic gamecard-border-basic font-silkscreen"
              href={steamGridDbKeyUrl}
              target="_blank"
              rel="noreferrer"
            >
              Abrir página de API ↗
            </a>
          </div>
        </div>
      </dialog>
    </>
  )
}
