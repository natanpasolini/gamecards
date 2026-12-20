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
import { BackupActions, controlsClass } from './BackupActions'
import { PresetManager } from './PresetManager'

const rowClass =
  'flex flex-col border md:border-0 border-neutral-700 md:flex-row items-center justify-start rounded-md md:rounded-full transition duration-300 hover:bg-neutral-700 cursor-pointer p-2 md:pl-4 gap-2 md:gap-4'
const pageButtonClass =
  'flex justify-center px-1 bg-neutral-700 border border-neutral-600 outline-none cursor-pointer hover:bg-neutral-600 active:bg-neutral-800'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 p-2" data-section={title}>
      <h1 className="font-silkscreen text-lg">{title}</h1>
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
  description: string
  children?: ReactNode
  action?: () => void
}) {
  const descriptionBlock = (
    <>
      <i className={'hn text-white text-[24px] ' + icon} />
      <div className="flex flex-col items-center md:items-start md:min-w-[50%]">
        <h1 className="font-silkscreen">{title}</h1>
        <p className="font-pixelify-sans text-sm">{description}</p>
      </div>
    </>
  )
  if (action)
    return (
      <button
        id={id}
        type="button"
        className={rowClass + ' text-left'}
        onClick={action}
      >
        {descriptionBlock}
      </button>
    )
  return (
    <div id={id} className={rowClass}>
      {descriptionBlock}
      {children}
    </div>
  )
}

export function SettingsPanel({
  dialog,
  games,
  presets,
  pageSize,
  changePageSize,
  importGames,
  savePresets,
}: {
  dialog: RefObject<HTMLDialogElement | null>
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
        <div className="modal-box relative flex flex-col h-[400px] bg-neutral-800 border border-neutral-700">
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
                title="Database"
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
                title="PRESETS"
                description="Seus presets de cores."
              >
                <BackupActions
                  kind="presets"
                  download={() => downloadBackup('presets', presets)}
                  upload={(file) => void upload('presets', file)}
                  importing={importing}
                  manage={() => manager.current?.showModal()}
                />
              </Row>
            </Section>
            <Section title="OUTROS">
              <Row
                id="configCardsPerPage"
                icon="hn-media"
                title="Cards por página"
                description="Selecione os cards por página:"
              >
                <div className={controlsClass}>
                  {pageSizes.map((size, index) => (
                    <button
                      type="button"
                      key={size}
                      data-cardsperpage={size}
                      aria-pressed={size === pageSize}
                      className={
                        pageButtonClass +
                        (index === 0 ? ' rounded-l' : '') +
                        (index === pageSizes.length - 1 ? ' rounded-r' : '') +
                        (size === pageSize ? ' bg-neutral-800' : '')
                      }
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
                description="Clique para ver as últimas atualizações"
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
      <PresetManager
        dialog={manager}
        presets={presets}
        remove={(name) => {
          const remaining = { ...presets }
          delete remaining[name]
          savePresets(remaining)
        }}
      />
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
