import { SteamGridDbSettings } from '../../steamgriddb/SteamGridDbSettings'
import { ImportReview } from './ImportReview'
import { PatchNotes } from '../../help/PatchNotes'
import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import {
  downloadBackup,
  prepareBackup,
  type BackupReview,
  type BackupKind,
} from '../backups'
import type { GameBackup, PresetBackup } from '../../library/types/legacy'
import type { LibraryGame } from '../../library/types/library'
import { pageSizes, type PageSize } from '../pageSize'
import { BackupActions } from './BackupActions'
import { PresetManager } from './PresetManager'
import './settingsPanel.css'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="settings-section" data-section={title}>
      <h2 className="font-silkscreen">{title}</h2>
      {children}
    </div>
  )
}

function Row({
  id,
  icon,
  title,
  description,
  children,
  action,
}: {
  id: string
  icon: string
  title: string
  description?: string
  children?: ReactNode
  action?: () => void
}) {
  const descriptionBlock = (
    <>
      <i aria-hidden="true" className={'hn settings-icon ' + icon} />
      <div className="settings-row-text">
        <h3 className="font-silkscreen">{title}</h3>
        {description && <p className="font-pixelify-sans">{description}</p>}
      </div>
    </>
  )
  if (action)
    return (
      <button
        id={id}
        type="button"
        className="settings-row settings-link"
        onClick={action}
      >
        {descriptionBlock}
        <span aria-hidden="true" className="settings-chevron" />
      </button>
    )
  return (
    <div id={id} className="settings-row">
      {descriptionBlock}
      {children}
    </div>
  )
}

export function SettingsPanel({
  dialog,
  steamGridDb,
  saveSteamGridDb,
  games,
  presets,
  pageSize,
  changePageSize,
  importGames,
  savePresets,
}: {
  dialog: RefObject<HTMLDialogElement | null>
  steamGridDb: { key: string; remember: boolean }
  saveSteamGridDb: (key: string, remember: boolean) => void
  games: LibraryGame[]
  presets: PresetBackup
  pageSize: PageSize
  changePageSize: (size: PageSize) => void
  importGames: (games: GameBackup[]) => void
  savePresets: (presets: PresetBackup) => void
}) {
  const manager = useRef<HTMLDialogElement>(null)
  const error = useRef<HTMLDialogElement>(null)
  const review = useRef<HTMLDialogElement>(null)
  const patches = useRef<HTMLDialogElement>(null)
  const inFlight = useRef(false)
  const [importing, setImporting] = useState(false)
  const [pending, setPending] = useState<BackupReview | null>(null)
  const [writeError, setWriteError] = useState('')

  useLayoutEffect(() => {
    if (pending && review.current && !review.current.open)
      review.current.showModal()
  }, [pending])

  function cancelImport() {
    setPending(null)
    setWriteError('')
  }

  async function upload(kind: BackupKind, file: File) {
    if (inFlight.current || pending) return
    inFlight.current = true
    setImporting(true)
    try {
      setPending(prepareBackup(kind, await file.text()))
    } catch {
      error.current?.showModal()
    } finally {
      inFlight.current = false
      setImporting(false)
    }
  }

  function confirmImport() {
    if (!pending) return
    try {
      if (pending.kind === 'db') importGames(pending.values)
      else savePresets(pending.values)
      review.current?.close()
      cancelImport()
    } catch {
      setWriteError(
        'Não foi possível gravar o backup. Os dados atuais foram mantidos.',
      )
    }
  }

  return (
    <>
      <dialog
        ref={dialog}
        className="modal outline-none"
        id="modalConfigs"
        aria-labelledby="settings-heading"
      >
        <div className="modal-box relative flex flex-col settings-panel bg-neutral-800 border border-neutral-700">
          <button
            type="button"
            aria-label="Fechar configurações"
            className="hn hn-window-close-solid text-red-600 absolute top-2 right-2 transition duration-300 hover:text-red-800 cursor-pointer"
            onClick={() => dialog.current?.close()}
          />
          <div className="flex flex-col gap-2 mb-2">
            <h1 className="font-silkscreen text-lg" id="settings-heading">
              CONFIGURAÇÕES
            </h1>
            <span className="w-full h-[2px] bg-neutral-500 rounded-full" />
          </div>
          <div
            className="flex-1 flex flex-col overflow-y-scroll outline-none gap-2"
            id="configsSections"
          >
            <Section title="DADOS">
              <Row
                id="configDatabase"
                icon="hn-data-science"
                title="Biblioteca"
                description="Dados da sua lista de jogos."
              >
                <BackupActions
                  kind="db"
                  download={() => downloadBackup('db', games)}
                  upload={(file) => void upload('db', file)}
                  importing={importing}
                />
              </Row>
              <Row
                id="configPresets"
                icon="hn-edit-solid"
                title="Presets"
                description="Veja e gerencie suas cores salvas."
                action={() => manager.current?.showModal()}
              />
            </Section>
            <Section title={'INTEGRAÇÕES'}>
              <SteamGridDbSettings
                settingsDialog={dialog}
                apiKey={steamGridDb.key}
                remember={steamGridDb.remember}
                save={saveSteamGridDb}
              />
            </Section>
            <Section title="OUTROS">
              <Row
                id="configCardsPerPage"
                icon="hn-media"
                title="Cards por página"
              >
                <div className="settings-controls font-silkscreen">
                  {pageSizes.map((size) => (
                    <button
                      type="button"
                      key={size}
                      data-cardsperpage={size}
                      aria-pressed={size === pageSize}
                      onClick={() => changePageSize(size)}
                    >
                      {String(size).padStart(2, '0')}
                    </button>
                  ))}
                </div>
              </Row>
              <Row
                id="configPatchNotes"
                icon="hn-refresh-solid"
                title="Patch Notes"
                description="Veja as últimas atualizações."
                action={() => patches.current?.showModal()}
              />
            </Section>
          </div>
          <span className="w-full h-[2px] bg-neutral-500 rounded-full" />
        </div>
      </dialog>
      <dialog
        ref={review}
        className="modal outline-none"
        aria-labelledby="review-heading"
        onClose={cancelImport}
      >
        <div className="modal-box bg-neutral-800 border border-neutral-700 font-pixelify-sans flex flex-col gap-3">
          <h1 className="font-silkscreen text-lg" id="review-heading">
            Revisar importação
          </h1>
          {pending && (
            <ImportReview
              pending={pending}
              currentCount={
                pending.kind === 'db'
                  ? games.length
                  : Object.keys(presets).length
              }
              cancel={() => review.current?.close()}
              confirm={confirmImport}
              error={writeError}
              download={() =>
                pending.kind === 'db'
                  ? downloadBackup('db', games)
                  : downloadBackup('presets', presets)
              }
            />
          )}
        </div>
      </dialog>
      <PatchNotes dialog={patches} />
      <PresetManager dialog={manager} presets={presets} save={savePresets}>
        <BackupActions
          kind="presets"
          download={() => downloadBackup('presets', presets)}
          upload={(file) => void upload('presets', file)}
          importing={importing}
        />
      </PresetManager>
      <dialog
        ref={error}
        id="modalErroUpload"
        className="modal"
        aria-label="Erro de importação"
      >
        <div className="flex flex-col justify-center items-center gap-4">
          <div className="alert alert-error max-w-[400px] md:max-w-full">
            <i className="hn hn-times-circle" />
            <span className="font-silkscreen">
              Erro: Arquivo JSON inválido ou corrompido!
            </span>
          </div>
          <button
            type="button"
            className="btn btn-error font-silkscreen w-[100px] h-[30px]"
            onClick={() => error.current?.close()}
          >
            ops!
          </button>
        </div>
      </dialog>
    </>
  )
}
