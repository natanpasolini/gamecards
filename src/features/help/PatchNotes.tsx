import type { RefObject } from 'react'
import {
  currentRelease,
  patchNotes,
  type PatchChange,
} from './patchNotesHistory'

import './patchNotes.css'

function PatchChanges({ changes }: { changes: PatchChange[] }) {
  return (
    <ul className="patch-notes-changes">
      {changes.map((change) => (
        <li key={change.text}>
          <span
            className="patch-notes-tag font-silkscreen"
            data-type={change.type}
          >
            {change.type}
          </span>
          <div>
            {change.label && (
              <strong className="font-silkscreen">
                {change.label.replace(/:$/, '')}
              </strong>
            )}
            <p>{change.text}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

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
          <article
            className="patch-notes-release"
            aria-labelledby="current-release-heading"
          >
            <h2 id="current-release-heading" className="font-silkscreen">
              Release {currentRelease.version}
            </h2>
            <p>{currentRelease.summary}</p>
            <PatchChanges changes={currentRelease.changes} />
          </article>
          <details className="patch-notes-history">
            <summary className="font-silkscreen">Histórico de versões</summary>
            {patchNotes.map((patch) => (
              <article key={patch.id} className="patch-notes-release">
                <h3 className="font-silkscreen">
                  {patch.group} {patch.version}
                </h3>
                {patch.summary && <p>{patch.summary}</p>}
                <PatchChanges changes={patch.changes} />
              </article>
            ))}
          </details>
        </div>
        <span className="w-full h-[2px] rounded-full bg-neutral-500"></span>
        <div className="flex justify-center items-center">
          <button
            type="button"
            className="btn gamecard-bg-basic gamecard-border-basic rounded-md p-2 font-silkscreen duration-200 cursor-pointer hover:bg-white hover:text-black hover:scale-105 active:scale-95"
            onClick={() =>
              window.open(
                'https://github.com/natanpasolini/gamecards',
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
