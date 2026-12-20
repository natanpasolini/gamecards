import { useRef } from 'react'
import type { BackupKind } from '../backups'

export const controlsClass =
  'flex flex-1 justify-center items-center font-silkscreen h-full'
const buttonClass =
  'flex justify-center p-1 bg-neutral-700 border border-neutral-600 outline-none cursor-pointer hover:bg-neutral-600 bg-neutral-800'

export function BackupActions({
  kind,
  download,
  upload,
  manage,
  importing,
}: {
  kind: BackupKind
  download: () => void
  upload: (file: File) => void
  manage?: () => void
  importing: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  const label = kind === 'db' ? 'jogos' : 'presets'

  return (
    <div className={controlsClass}>
      <button
        type="button"
        aria-label={'Exportar ' + label}
        className={buttonClass + ' rounded-l'}
        onClick={download}
      >
        <i className="hn hn-download-alt-solid" />
      </button>
      <button
        type="button"
        aria-label={'Importar ' + label}
        className={buttonClass + ' rounded-r'}
        disabled={importing}
        onClick={() => input.current?.click()}
      >
        <i className="hn hn-upload-alt-solid" />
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
      {manage && (
        <button
          type="button"
          aria-label="Meus presets"
          className={buttonClass + ' rounded-l'}
          onClick={manage}
        >
          <i className="hn hn-pencil-solid" />
        </button>
      )}
    </div>
  )
}
