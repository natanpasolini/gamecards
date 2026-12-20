import type { RefObject } from 'react'
import type { PresetBackup } from '../../library/types/legacy'

export function PresetManager({
  dialog,
  presets,
  remove,
}: {
  dialog: RefObject<HTMLDialogElement | null>
  presets: PresetBackup
  remove: (name: string) => void
}) {
  return (
    <dialog
      ref={dialog}
      className="modal outline-none"
      id="modalMyPresets"
      aria-labelledby="my-presets-heading"
    >
      <div className="modal-box flex flex-col bg-neutral-800 border border-neutral-700 relative gap-2 h-[400px]">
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
        <div
          className="grid grid-cols-2 md:grid-cols-3 gap-4 p-2 overflow-y-scroll flex-1 outline-none items-start"
          id="presetsGrid"
        >
          {Object.entries(presets).map(([name, color]) => (
            <div
              className="flex flex-col justify-center items-center"
              key={name}
            >
              <span
                className="w-[36px] h-[36px] rounded box-shadow border border-neutral-500"
                style={{ background: color }}
              />
              <h1 className="font-silkscreen truncate line-clamp-1">{name}</h1>
              <div className="flex flex-row justify-center items-center gap-2">
                <h1 className="font-silkscreen">{color}</h1>
                <button
                  type="button"
                  aria-label={'Excluir preset ' + name}
                  className="flex justify-center items-center outline-none cursor-pointer group"
                  onClick={() => {
                    if (window.confirm(`Deletar '${name}'?`)) remove(name)
                  }}
                >
                  <i className="hn hn-trash-solid group-hover:text-red-500" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <span className="w-full h-[2px] bg-neutral-500 rounded-full" />
      </div>
    </dialog>
  )
}
