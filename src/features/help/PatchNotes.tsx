import type { RefObject } from 'react'
import { patchNotes } from './patchNotesHistory'

export function PatchNotes({
  dialog,
}: {
  dialog: RefObject<HTMLDialogElement | null>
}) {
  return (
    <dialog
      ref={dialog}
      aria-labelledby="patch-notes-heading"
      id="modalPatchNotes"
      className="modal outline-none"
    >
      <div className="modal-box flex flex-col bg-neutral-800 border border-neutral-700 relative h-[80%] gap-2">
        <button
          type="button"
          aria-label="Fechar Patch Notes"
          className="hn hn-window-close-solid text-red-600 absolute top-2 right-2 hover:text-red-800 cursor-pointer"
          onClick={() => dialog.current?.close()}
        />
        <div className="flex flex-col w-full">
          <h1
            className="font-silkscreen font-bold text-lg"
            id="patch-notes-heading"
          >
            Patch notes
          </h1>
        </div>
        <span className="w-full h-[2px] rounded-full bg-neutral-500"></span>
        <div
          className="flex flex-col gap-4 p-2 overflow-y-scroll flex-1 outline-none"
          id="patchNotesBlocks"
        >
          {patchNotes.map((patch) => (
            <article
              key={patch.id}
              className="bg-stone-900 border-l-2 gamecard-border-basic rounded p-2"
            >
              <div className="flex flex-col">
                <h1 className="font-silkscreen">
                  <b>{patch.group}</b> {patch.version}
                </h1>
                <span className="w-full h-[2px] rounded-full bg-stone-800" />
              </div>
              <div className="flex flex-col gap-4" id={'changes-' + patch.id}>
                {patch.changes.map((change) => (
                  <div
                    key={change.text}
                    className="flex flex-row items-start gap-2"
                  >
                    <div className="flex justify-center items-center border gamecard-border-basic gamecard-bg-basic shrink-0 font-silkscreen text-[12px] px-1">
                      {change.type}
                    </div>
                    <p className="font-silkscreen text-sm flex-1">
                      {change.label && (
                        <>
                          <b>{change.label}</b>{' '}
                        </>
                      )}
                      {change.text}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
        <span className="w-full h-[2px] rounded-full bg-neutral-500"></span>
        <div className="flex justify-center items-center">
          <button
            type="button"
            className="btn gamecard-bg-basic gamecard-border-basic rounded-md p-2 font-silkscreen duration-200 cursor-pointer hover:bg-white hover:text-black hover:scale-105 active:scale-95"
            onClick={() =>
              window.open(
                'https://github.com/natanpasolini/gamelist',
                '_blank',
                'noopener,noreferrer',
              )
            }
          >
            github
          </button>
        </div>
      </div>
    </dialog>
  )
}
