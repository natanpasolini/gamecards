import type { ReactNode } from 'react'

type ToolbarActions = { openGuide: () => void; openSettings: () => void }

export function Toolbar({
  openGuide,
  openSettings,
  filters,
}: ToolbarActions & {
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
