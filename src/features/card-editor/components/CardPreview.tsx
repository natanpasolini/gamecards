import { CardBadges } from '../../library/components/CardBadges'
import { cardBackground, type CardDraft } from '../cardDraft'
export function CardPreview({
  draft,
  back,
  changed,
}: {
  draft: CardDraft
  back: boolean
  changed: boolean
}) {
  const imageStyle = draft.imgStyle || 'object-fill'
  const imagePosition = draft.imgPos || 'object-center'
  const style = changed ? cardBackground(draft.color) : undefined
  return (
    <div className="card-preview-frame">
      <figure>
        <div
          className={`${back ? 'hidden' : 'flex'} rounded-xl flex-col py-6 px-4 shadow-md w-full backdrop-blur-md border`}
          style={style}
          id="previewcardCard"
        >
          <div className="relative">
            <div className="px-[6px] rounded flex justify-center items-center card-year absolute -rotate-30 select-none top-1 -left-3">
              <span
                className="text-white text-2xl leading-none font-silkscreen"
                id="previewcardYear"
              >
                {draft.year || (changed ? 'ANO' : 'ANO!')}
              </span>
            </div>
            <div className="w-full px-5 py-3">
              <div className="border-2 rounded">
                <div className="card-cover aspect-video flex justify-center">
                  <img
                    src={draft.imglink || './src/assets/placeholder.webp'}
                    alt=""
                    className={`aspect-video border border-white rounded ${changed ? imageStyle + ' ' + imagePosition : ''}`}
                    id="previewcardImg"
                  />
                  <CardBadges
                    contentKind={draft.contentKind}
                    earlyAccess={draft.earlyAccess}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-center items-center h-full">
            <div className="bg-transparent pb-2 w-full flex justify-center items-center h-[60px]">
              <h1
                className="text-white text-center text-xl font-silkscreen line-clamp-2 text-shadow-[2px_2px_4px_rgba(0,0,0,1)] drop-shadow-md/60"
                id="previewcardTitle"
              >
                {draft.title || 'TÍTULO'}
              </h1>
            </div>
            <div
              className="flex flex-row w-full rounded-lg border-2"
              style={style}
              id="previewcardStats"
            >
              <div className="flex flex-col flex-1 items-start rounded-lg rounded-r-none">
                <div className="flex justify-start items-center px-2 py-1 gap-2">
                  <i className="hn hn-trophy-solid text-gold text-3xl text-shadow-lg/60"></i>
                  <span
                    className="text-white leading-none text-3xl font-micro-5 select-none text-shadow-lg/60"
                    id="previewcardAchievements"
                  >
                    {Number(draft.maxachievements)
                      ? draft.achievements + '/' + draft.maxachievements
                      : 'CONQUISTAS'}
                  </span>
                </div>
                <div className="flex justify-start items-center px-2 py-1 gap-2">
                  <i className="hn hn-clock text-gold text-3xl text-shadow-lg/60"></i>
                  <span
                    className="text-white leading-none text-3xl flex-1 font-micro-5 select-none text-shadow-lg/60"
                    id="previewcardHours"
                  >
                    {draft.hours ? draft.hours + 'h' : 'HORAS'}
                  </span>
                </div>
              </div>
              <div className="flex justify-end w-[50%]">
                <div
                  className={`p-2 flex flex-1 justify-center items-center border-2 border-transparent rounded-md ${changed ? 'score-' + (draft.score || 'N/A') : ''}`}
                  id="previewcardScoreBG"
                >
                  <span
                    className="text-3xl font-pixelify-sans select-none text-shadow-lg/60"
                    id="previewcardScore"
                  >
                    {draft.score || (changed ? 'N/A' : 'NOTA')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          className="rounded-xl flex flex-col py-6 pb-3 px-4 shadow-md w-full max-h-[400px] backdrop-blur-md border"
          id="versoCreator"
          style={style}
          hidden={!back}
        >
          <h1 className="font-silkscreen text-white text-shadow-[2px_2px_4px_rgba(0,0,0,1)] truncate">
            {draft.title || 'TÍTULO'}
          </h1>
          <div className="card-description w-full flex-1 bg-black/25 border border-black rounded">
            <p
              className="font-pixelify-sans p-2 opacity-90 select-none"
              id="previewcardDesc"
            >
              {draft.desc}
            </p>
          </div>
          <div className="flex flex-row items-end justify-between w-full min-h-[20%]">
            <div className="bg-black/10 rounded px-2">
              <p className="font-silkscreen text-white opacity-25 text-shadow-[2px_2px_4px_rgba(0,0,0,1)] select-none"></p>
            </div>
            <div className="flex flex-col">
              <p className="font-silkscreen text-white opacity-25 text-shadow-[2px_2px_4px_rgba(0,0,0,1)] select-none"></p>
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
  )
}
