import { cardCreationDate, formatCardDate, isCardDate } from '../utils/cardDate'
import { CardBadges } from './CardBadges'
import { useState } from 'react'
import {
  gameStatuses,
  type CardSelectionMode,
  type LibraryGame,
} from '../types/library'

export function GameCard({
  game,
  selectionMode,
  onSelect,
}: {
  game: LibraryGame
  selectionMode: CardSelectionMode
  onSelect: (game: LibraryGame) => void
}) {
  const {
    uid,
    title,
    year,
    score,
    imglink,
    imgstyle,
    background,
    desc,
    maxachievements,
  } = game
  const [flipped, setFlipped] = useState(false)
  const hours = game.hours + 'h'
  const hasAchievements = !(
    Number(game.achievements) < 0 || Number(maxachievements) <= 0
  )
  const golden =
    hasAchievements && Number(game.achievements) === Number(maxachievements)
  const achievements = hasAchievements
    ? game.achievements + '/' + maxachievements
    : 'N/A'
  const textColor = golden ? 'gold' : 'white'
  const bgColor = golden ? 'gamecard-bg-gold' : ''
  const dropShadow = golden ? 'animate-drop-shadow-glow-gold' : ''
  const imgclasses = imgstyle.slice(0, 2).join(' ')
  const [r, g, b] = background.map(Number)
  const style = {
    background: `radial-gradient(circle,rgba(${r}, ${g}, ${b}, 0.7) 0%, rgba(${Math.round(r * 0.4)}, ${Math.round(g * 0.4)}, ${Math.round(b * 0.4)}, 0.7) 100%)`,
    borderColor: `rgb(${r},${g},${b})`,
  }
  const dataFormatada = formatCardDate(
    isCardDate(game.cardDate) ? game.cardDate : cardCreationDate(uid),
  )
  const action =
    selectionMode === 'edit'
      ? 'Editar'
      : selectionMode === 'delete'
        ? 'Excluir'
        : 'Virar'
  function activate() {
    if (selectionMode === 'view') setFlipped((current) => !current)
    else onSelect(game)
  }
  return (
    <div
      className={`flex flex-row justify-center items-center w-full gap-4 ${dropShadow}`}
      id="gamecard"
      data-uid={uid}
      data-year={year}
      data-score={score}
      role="button"
      tabIndex={0}
      aria-label={`${action} card: ${title}`}
      aria-description={
        game.status === 'playing' || game.status === 'abandoned'
          ? gameStatuses[game.status]
          : undefined
      }
      aria-pressed={selectionMode === 'view' ? flipped : undefined}
      onClick={activate}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || event.repeat) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          activate()
        }
      }}
    >
      <div
        className="hover-3d h-full min-h-[400px] w-[320px] md:w-[350px] lg:w-[400px]"
        id="virarCard"
      >
        <figure>
          <div
            hidden={flipped}
            className={`card-hidden rounded-xl flex flex-col py-6 px-4 h-full shadow-md backdrop-blur-md border ${bgColor}`}
            style={style}
            id="frenteCard"
          >
            <div className="relative">
              <div className="min-w-[85px] m-0 rounded flex justify-center items-center card-year absolute -rotate-30 select-none top-1 -left-3">
                <span
                  className={`text-${textColor} text-2xl leading-none font-silkscreen`}
                >
                  {year}!
                </span>
              </div>
              <div className="w-full px-5 py-3">
                <div className="border-2 rounded">
                  <div className="card-cover aspect-video flex justify-center">
                    <img
                      src={imglink || undefined}
                      alt=""
                      className={`aspect-video border border-white rounded ${imgclasses}`}
                    />
                    <CardBadges
                      contentKind={game.contentKind}
                      earlyAccess={game.earlyAccess}
                      status={game.status}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-center items-center h-full">
              <div className="bg-transparent pb-2 w-full flex justify-center items-center h-[60px]">
                <h1
                  className={`text-${textColor} text-center text-xl font-silkscreen line-clamp-2 text-shadow-[2px_2px_4px_rgba(0,0,0,1)] drop-shadow-md/60`}
                  id="gameTitle"
                >
                  {title}
                </h1>
              </div>
              <div
                className={`flex flex-row w-full rounded-lg ${bgColor} border-2`}
                style={style}
              >
                <div className="flex flex-col flex-1 items-start rounded-lg rounded-r-none">
                  <div className="flex justify-start items-center px-2 py-1 gap-2">
                    <i className="hn hn-trophy-solid text-gold text-3xl text-shadow-lg/60"></i>
                    <span className="text-white leading-none text-3xl font-micro-5 select-none text-shadow-lg/60">
                      {achievements}
                    </span>
                  </div>
                  <div className="flex justify-start items-center px-2 py-1 gap-2">
                    <i className="hn hn-clock text-gold text-3xl text-shadow-lg/60"></i>
                    <span className="text-white leading-none text-3xl flex-1 font-micro-5 select-none text-shadow-lg/60">
                      {hours}
                    </span>
                  </div>
                </div>
                <div className="flex justify-end w-[50%]">
                  <div
                    className={`p-2 flex flex-1 justify-center items-center border-2 rounded-md score-${score}`}
                  >
                    <span className="text-3xl font-pixelify-sans select-none text-shadow-lg/60">
                      {score}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            hidden={!flipped}
            className={`card-visible rounded-xl flex flex-col py-6 pb-3 px-4 shadow-md w-[320px] h-full md:w-[350px] lg:w-[400px] max-h-[400px] backdrop-blur-md border ${bgColor}`}
            style={style}
            id="versoCard"
          >
            <h1
              className={`font-silkscreen text-${textColor} text-shadow-[2px_2px_4px_rgba(0,0,0,1)] truncate`}
            >
              {title}
            </h1>
            <div className="card-description w-full flex-1 bg-black/25 border border-black rounded">
              <p className="font-pixelify-sans p-2 opacity-90 select-none">
                {desc}
              </p>
            </div>
            <div className="flex flex-row items-end justify-between w-full min-h-[20%]">
              <div className="bg-black/10 rounded px-2">
                <p className="font-silkscreen text-white opacity-25 text-shadow-[2px_2px_4px_rgba(0,0,0,1)] select-none">
                  {dataFormatada}
                </p>
              </div>
              <div className="flex flex-col">
                <p
                  className={`font-silkscreen text-${textColor} opacity-25 text-shadow-[2px_2px_4px_rgba(0,0,0,1)] select-none`}
                >
                  {uid}
                </p>
              </div>
            </div>
          </div>
        </figure>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
      </div>
    </div>
  )
}
