import type { ReactNode } from 'react'
import type { CardMode } from '../library/types/library'

type ToolbarActions = { openGuide: () => void; openSettings: () => void }

export function Toolbar({
  openGuide,
  openSettings,
  create,
  mode,
  toggleMode,
  filters,
}: ToolbarActions & {
  create: () => void
  mode: CardMode
  toggleMode: (mode: Exclude<CardMode, 'default'>) => void
  filters: ReactNode
}) {
  return (
    <nav aria-label="Ferramentas">
      <div className="flex flex-col md:flex-row justify-between items-center p-4 gap-6 w-full sticky top-0 bg-neutral-800 z-10 box-shadow border border-neutral-700">
        <div className="hidden md:flex justify-start items-center gap-[15px] flex-1">
          <button
            type="button"
            aria-label="Guia do Usuário"
            className="flex items-center justify-center rounded-full w-[36px] h-[36px] hover:bg-neutral-700 cursor-pointer group"
            onClick={openGuide}
          >
            <i className="inline-block absolute opacity-100 hn hn-question text-white text-[24px] transition duration-300 group-hover:opacity-0"></i>
            <i className="inline-block absolute opacity-0 hn hn-question-solid text-white text-[24px] transition duration-300 group-hover:opacity-100"></i>
          </button>
        </div>
        <div className="flex flex-row gap-2 justify-center gap-[15px] flex-1">
          <button
            type="button"
            aria-label="Novo jogo"
            className="flex items-center justify-center rounded-full w-[36px] h-[36px] hover:bg-neutral-700 cursor-pointer group"
            onClick={create}
          >
            <i className="hn hn-plus text-white text-[24px] inline-block absolute opacity-100 transition duration-300 group-hover:opacity-0"></i>
            <i className="hn hn-plus-solid text-white text-[24px] inline-block absolute opacity-0 transition duration-300 group-hover:opacity-100"></i>
          </button>
          <button
            type="button"
            aria-label="Excluir cards"
            aria-pressed={mode === 'trash'}
            className="flex items-center justify-center rounded-full w-[36px] h-[36px] hover:bg-neutral-700 cursor-pointer group"
            onClick={() => toggleMode('trash')}
          >
            <i
              className="hn hn-trash text-white text-[24px] inline-block absolute opacity-100 transition duration-300 group-hover:opacity-0"
              style={mode === 'trash' ? { color: 'red' } : undefined}
            />
            <i className="hn hn-trash-solid text-red-500 text-[24px] inline-block absolute opacity-0 transition duration-300 group-hover:opacity-100"></i>
          </button>
          <button
            type="button"
            aria-label="Editar cards"
            aria-pressed={mode === 'edit'}
            className="flex items-center justify-center rounded-full w-[36px] h-[36px] hover:bg-neutral-700 cursor-pointer group"
            onClick={() => toggleMode('edit')}
          >
            <i
              className="hn hn-pencil text-white text-[24px] inline-block absolute opacity-100 transition duration-300 group-hover:opacity-0"
              style={mode === 'edit' ? { color: 'cyan' } : undefined}
            />
            <i className="hn hn-pencil-solid text-cyan-300 text-[24px] inline-block absolute opacity-0 transition duration-300 group-hover:opacity-100"></i>
          </button>
        </div>
        <div className="flex flex-row justify-end gap-[15px] flex-1">
          {filters}
          <button
            type="button"
            aria-label="Configurações"
            className="hidden md:flex items-center justify-center relative rounded-full w-[36px] h-[36px] hover:bg-neutral-700 cursor-pointer group"
            onClick={openSettings}
          >
            <i className="inline-block absolute opacity-100 hn hn-cog text-white text-[24px] transition duration-300 group-hover:opacity-0 group-hover:-rotate-90"></i>
            <i className="inline-block absolute opacity-0 hn hn-cog-solid text-white text-[24px] transition duration-300 group-hover:opacity-100 group-hover:-rotate-90"></i>
          </button>
        </div>
      </div>
    </nav>
  )
}
