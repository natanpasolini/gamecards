import { useState } from 'react'
import { updatePreset } from '../updatePreset'
import type { ReactNode, RefObject } from 'react'
import type { PresetBackup } from '../../library/types/legacy'

export function PresetManager({
  dialog,
  presets,
  save,
  children,
}: {
  dialog: RefObject<HTMLDialogElement | null>
  presets: PresetBackup
  save: (presets: PresetBackup) => void
  children: ReactNode
}) {
  const [draft, setDraft] = useState<{
    original?: string
    name: string
    color: string
  } | null>(null)
  const [error, setError] = useState('')
  const entries = Object.entries(presets)

  function startEditing(value: typeof draft) {
    setError('')
    setDraft(value)
  }

  function remove(name: string) {
    if (!window.confirm(`Deletar '${name}'?`)) return
    try {
      save(Object.fromEntries(entries.filter(([key]) => key !== name)))
    } catch {
      setError('Não foi possível excluir o preset.')
    }
  }

  return (
    <dialog
      ref={dialog}
      className="modal outline-none"
      id="modalMyPresets"
      aria-labelledby="my-presets-heading"
      onClose={() => startEditing(null)}
    >
      <div className="modal-box flex flex-col bg-neutral-800 border border-neutral-700 relative gap-2 settings-panel">
        <button
          type="button"
          aria-label="Fechar meus presets"
          className="hn hn-window-close-solid text-red-600 absolute top-2 right-2 hover:text-red-800 cursor-pointer"
          onClick={() => dialog.current?.close()}
        />
        <h1 className="font-silkscreen text-lg" id="my-presets-heading">
          Meus Presets
        </h1>
        <span className="w-full h-[2px] bg-neutral-500 rounded-full" />
        <div className="preset-list">
          {draft ? (
            <form
              className="preset-form"
              onSubmit={(event) => {
                event.preventDefault()
                const result = updatePreset(presets, draft)
                if (!result.ok) {
                  setError(result.message)
                  return
                }
                try {
                  save(result.presets)
                  startEditing(null)
                } catch {
                  setError('Não foi possível salvar o preset.')
                }
              }}
            >
              <h2 className="font-silkscreen">
                {draft.original === undefined ? 'Novo preset' : 'Editar preset'}
              </h2>
              <label className="preset-color-field">
                Cor
                <input
                  type="color"
                  value={draft.color}
                  onChange={(event) =>
                    setDraft({ ...draft, color: event.target.value })
                  }
                />
                <output className="font-pixelify-sans">{draft.color}</output>
              </label>
              <label>
                Nome
                <input
                  autoFocus
                  placeholder="Ex.: Roxo"
                  type="text"
                  required
                  value={draft.name}
                  onChange={(event) =>
                    setDraft({ ...draft, name: event.target.value })
                  }
                />
              </label>
              <div className="settings-controls font-silkscreen">
                <button type="button" onClick={() => startEditing(null)}>
                  Cancelar
                </button>
                <button type="submit">Salvar</button>
              </div>
            </form>
          ) : (
            <ul id="presetsGrid">
              {entries.length === 0 && (
                <li className="font-pixelify-sans">Nenhum preset salvo.</li>
              )}
              {entries.map(([name, color]) => (
                <li className="preset-row" key={name}>
                  <span
                    className="preset-swatch"
                    aria-hidden="true"
                    style={{ background: color }}
                  />
                  <div className="preset-name">
                    <h2 className="font-silkscreen">{name}</h2>
                    <p className="font-pixelify-sans">{color}</p>
                  </div>
                  <div className="settings-controls font-silkscreen">
                    <button
                      type="button"
                      aria-label={'Editar preset ' + name}
                      onClick={() =>
                        startEditing({ original: name, name, color })
                      }
                    >
                      <i aria-hidden="true" className="hn hn-pencil-solid" />
                      Editar
                    </button>
                    <button
                      type="button"
                      aria-label={'Excluir preset ' + name}
                      onClick={() => remove(name)}
                    >
                      <i aria-hidden="true" className="hn hn-trash-solid" />
                      Excluir
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {error && (
            <p className="font-pixelify-sans" role="alert">
              {error}
            </p>
          )}
        </div>
        {!draft && (
          <footer className="preset-footer">
            <div className="settings-controls font-silkscreen">
              <button
                type="button"
                onClick={() => startEditing({ name: '', color: '#542989' })}
              >
                Novo preset
              </button>
            </div>
            {children}
          </footer>
        )}
      </div>
    </dialog>
  )
}
