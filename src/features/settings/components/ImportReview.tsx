import {
  backupCount,
  duplicateGameIdCount,
  type BackupReview,
} from '../backups'

export function ImportReview({
  pending,
  currentCount,
  cancel,
  confirm,
  download,
  recovery = false,
  error,
}: {
  pending: BackupReview
  currentCount?: number
  cancel: () => void
  confirm: () => void
  download: () => void
  recovery?: boolean
  error?: string
}) {
  const count = backupCount(pending)
  const label = pending.kind === 'db' ? 'jogos' : 'presets'
  const duplicates =
    pending.kind === 'db' ? duplicateGameIdCount(pending.values) : 0

  return (
    <div className="flex flex-col gap-3">
      <p>
        {recovery ? 'Restaurar' : 'Importar'}{' '}
        <strong>
          {count} {label}
        </strong>
        .
      </p>
      <p>
        {recovery
          ? 'A confirmação substitui os dados locais desse tipo.'
          : `A confirmação substitui ${currentCount ?? 0} ${label} deste navegador.`}
      </p>
      {duplicates > 0 && (
        <p>
          {duplicates} ocorrências de IDs repetidos receberão novos IDs. Todos
          os jogos serão mantidos.
        </p>
      )}
      {error && (
        <p role="alert" className="alert alert-error">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={download}>
          {recovery ? 'Baixar dados originais' : 'Exportar dados atuais'}
        </button>
        <button type="button" className="btn" autoFocus onClick={cancel}>
          Cancelar
        </button>
        <button type="button" className="btn btn-warning" onClick={confirm}>
          Confirmar substituição
        </button>
      </div>
    </div>
  )
}
