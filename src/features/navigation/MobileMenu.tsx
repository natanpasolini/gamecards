import { StatisticsButton } from '../statistics/StatisticsPanel'
import { useState } from 'react'

export function MobileMenu({
  openGuide,
  openSettings,
  openStatistics,
}: {
  openGuide: () => void
  openSettings: () => void
  openStatistics: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="flex flex-col-reverse p-1 gap-1 md:hidden justify-center items-center rounded-full absolute fixed bottom-1 right-1 z-100 bg-neutral-800 border border-neutral-700 box-shadow">
      <button
        type="button"
        aria-label="Menu"
        aria-expanded={expanded}
        aria-controls="hamburger"
        className="flex items-center justify-center relative rounded-full w-[36px] h-[36px] hover:bg-neutral-700 cursor-pointer group"
        onClick={() => setExpanded((value) => !value)}
      >
        <i className="inline-block absolute opacity-100 hn hn-bullet-list text-white text-[24px] transition duration-300 group-hover:opacity-0"></i>
        <i className="inline-block absolute opacity-0 hn hn-bullet-list-solid text-white text-[24px] transition duration-300 group-hover:opacity-100"></i>
      </button>
      <div
        hidden={!expanded}
        className="flex flex-col-reverse gap-1 justify-center items-center transition duration-300"
        id="hamburger"
      >
        <button
          type="button"
          aria-label="Configurações"
          className="flex items-center justify-center relative rounded-full w-[36px] h-[36px] hover:bg-neutral-700 cursor-pointer group"
          onClick={openSettings}
        >
          <i className="inline-block absolute opacity-100 hn hn-cog text-white text-[24px] transition duration-300 group-hover:opacity-0 group-hover:-rotate-90"></i>
          <i className="inline-block absolute opacity-0 hn hn-cog-solid text-white text-[24px] transition duration-300 group-hover:opacity-100 group-hover:-rotate-90"></i>
        </button>
        <StatisticsButton open={openStatistics} />
        <div className="flex justify-start items-center gap-[15px] flex-1">
          <button
            type="button"
            aria-label="Guia do Usuário"
            className="flex items-center justify-center rounded-full w-[36px] h-[36px] hover:bg-neutral-700 cursor-pointer"
            onClick={openGuide}
          >
            <i className="hn hn-question text-white text-[24px]"></i>
          </button>
        </div>
      </div>
    </div>
  )
}
