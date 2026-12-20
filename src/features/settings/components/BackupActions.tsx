import { useRef } from 'react'
import type { BackupKind } from '../backups'

export function BackupActions({
  kind,
  download,
  upload,
  importing,
}: {
  kind: BackupKind
  download: () => void
  upload: (file: File) => void
  importing: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  const label = kind === 'db' ? 'jogos' : 'presets'

  return (
    <div className="settings-controls font-silkscreen">
      <button type="button" aria-label={'Exportar ' + label} onClick={download}>
        <i aria-hidden="true" className="hn hn-download-alt-solid" />
        <span>Exportar</span>
      </button>
      <button
        type="button"
        aria-label={'Importar ' + label}
        disabled={importing}
        onClick={() => input.current?.click()}
      >
        <i aria-hidden="true" className="hn hn-upload-alt-solid" />
        <span>Importar</span>
      </button>
      <input
        ref={input}
        type="file"
        id={kind === 'db' ? 'dbFileInputHandler' : 'presetsFileInputHandler'}
        className="hidden"
        accept=".json"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (file) upload(file)
        }}
      />
    </div>
  )
}
