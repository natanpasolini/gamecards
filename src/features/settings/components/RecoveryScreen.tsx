import { useState } from 'react'
import type { ChangeEvent } from 'react'
import {
  normalizeBackup,
  persistGames,
  persistPresets,
  type DamagedBackup,
} from '../../library/services/legacyStorage'
import {
  downloadBackupText,
  prepareBackup,
  type BackupReview,
} from '../backups'
import { ImportReview } from './ImportReview'

function RecoveryItem({ damaged }: { damaged: DamagedBackup }) {
  const [pending, setPending] = useState<BackupReview | null>(null)
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const label = damaged.kind === 'db' ? 'jogos' : 'presets'
  const download = () => downloadBackupText(damaged.kind, damaged.raw, true)

  async function select(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    setError('')
    setReading(true)
    try {
      setPending(prepareBackup(damaged.kind, await file.text()))
    } catch {
      setError('Não foi possível ler um backup válido para estes dados.')
    } finally {
      setReading(false)
    }
  }

  function restore() {
    if (!pending) return
    try {
      if (pending.kind === 'db') persistGames(normalizeBackup(pending.values))
      else persistPresets(pending.values)
      window.location.reload()
    } catch {
      setError(
        'Não foi possível gravar o backup. Os dados originais ainda podem ser baixados.',
      )
    }
  }

  return (
    <section className="border border-neutral-700 rounded p-4 flex flex-col gap-3">
      <h2 className="font-silkscreen text-lg">Backup de {label}</h2>
      {pending ? (
        <ImportReview
          pending={pending}
          recovery
          error={error}
          download={download}
          confirm={restore}
          cancel={() => {
            setPending(null)
            setError('')
          }}
        />
      ) : (
        <>
          {error && (
            <p className="alert alert-error" role="alert">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn" onClick={download}>
              Baixar dados originais de {label}
            </button>
            <button
              type="button"
              className="btn"
              disabled={reading}
              onClick={() => {
                setError('')
                setPending(
                  damaged.kind === 'db'
                    ? { kind: 'db', values: [] }
                    : { kind: 'presets', values: {} },
                )
              }}
            >
              Começar sem {label}
            </button>
          </div>
          <label className="flex flex-col gap-2">
            Selecionar backup de {label}
            <input
              type="file"
              accept=".json"
              disabled={reading}
              onChange={(event) => void select(event)}
            />
          </label>
        </>
      )}
    </section>
  )
}

export function RecoveryScreen({ damaged }: { damaged?: DamagedBackup[] }) {
  return (
    <main className="max-w-[680px] mx-auto p-5 flex flex-col gap-4 font-pixelify-sans">
      <h1 className="font-silkscreen text-xl">Recuperação de dados</h1>
      {damaged ? (
        <>
          <p>
            O Gamecards encontrou dados locais inválidos. Os arquivos originais
            continuam no navegador até você confirmar uma substituição.
          </p>
          {damaged.map((item) => (
            <RecoveryItem key={item.kind} damaged={item} />
          ))}
        </>
      ) : (
        <p role="alert">
          O navegador bloqueou o acesso aos dados locais. Confira as permissões
          de armazenamento para este site.
        </p>
      )}
      <button
        type="button"
        className="btn self-start"
        onClick={() => window.location.reload()}
      >
        Recarregar
      </button>
    </main>
  )
}
