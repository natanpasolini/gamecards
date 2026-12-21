import type { CardContentKind } from '../types/library'
import './cardBadges.css'

export function CardBadges({
  contentKind,
  earlyAccess,
}: {
  contentKind?: CardContentKind | ''
  earlyAccess?: boolean
}) {
  const label =
    contentKind === 'dlc' ? 'DLC' : contentKind === 'demo' ? 'Demo' : null
  if (!label && earlyAccess !== true) return null

  return (
    <div className="card-badges">
      {label && (
        <span className="card-badge font-silkscreen" data-kind={contentKind}>
          {label}
        </span>
      )}
      {earlyAccess === true && (
        <span className="card-badge font-silkscreen" data-kind="early">
          Early Access
        </span>
      )}
    </div>
  )
}
