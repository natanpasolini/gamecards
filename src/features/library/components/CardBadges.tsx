import {
  gameStatuses,
  type CardContentKind,
  type GameStatus,
} from '../types/library'
import './cardBadges.css'

export function CardBadges({
  contentKind,
  earlyAccess,
  status,
}: {
  contentKind?: CardContentKind | ''
  earlyAccess?: boolean
  status?: GameStatus | '' | null
}) {
  const label =
    contentKind === 'dlc' ? 'DLC' : contentKind === 'demo' ? 'Demo' : null
  const showRibbon = status === 'playing' || status === 'abandoned'

  return (
    <>
      {showRibbon && (
        <span
          className="card-status-corner"
          role="img"
          aria-label={gameStatuses[status]}
          title={gameStatuses[status]}
        >
          <span className="card-status-ribbon" data-status={status}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                fillRule="evenodd"
                d={
                  status === 'playing'
                    ? 'M6 5h12v2h3v3h2v8h-2v2h-4l-3-4h-4l-3 4H3v-2H1v-8h2V7h3zm1 4v2H5v2h2v2h2v-2h2v-2H9V9zm9 0v2h2V9zm2 3v2h2v-2z'
                    : 'M7 2h10v2h3v3h2v9h-5v5H7v-5H2V7h2V4h3zm-2 6v5h5V8zm9 0v5h5V8zm-3 5v2h2v-2zm-2 5v3h2v-3zm4 0v3h2v-3z'
                }
              />
            </svg>
          </span>
        </span>
      )}
      {(label || earlyAccess === true) && (
        <div className="card-badges">
          {label && (
            <span
              className="card-badge font-silkscreen"
              data-kind={contentKind}
            >
              {label}
            </span>
          )}
          {earlyAccess === true && (
            <span className="card-badge font-silkscreen" data-kind="early">
              Early Access
            </span>
          )}
        </div>
      )}
    </>
  )
}
