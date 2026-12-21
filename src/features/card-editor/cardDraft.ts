import { cardCreationDate, isCardDate } from '../library/utils/cardDate'
import {
  isGameStatus,
  type CardContentKind,
  type GameStatus,
  type LibraryGame,
} from '../library/types/library'

export type CardDraft = {
  cardDate: string
  title: string
  year: string
  achievements: string
  maxachievements: string
  hours: string
  score: string
  imglink: string
  imgStyle: string
  imgPos: string
  color: string
  desc: string
  contentKind: CardContentKind | ''
  earlyAccess: boolean
  status: GameStatus | ''
  completedManually: boolean
}

export type CardValues = Omit<LibraryGame, 'uid'>

export function hexToRgb(hex: string): [number, number, number] {
  const value = hex.slice(1)
  return [0, 2, 4].map((index) =>
    parseInt(value.slice(index, index + 2), 16),
  ) as [number, number, number]
}

function rgbToHex(rgb: LibraryGame['background']) {
  return (
    '#' +
    rgb.map((value) => Number(value).toString(16).padStart(2, '0')).join('')
  )
}

export function cardBackground(color: string) {
  const [r, g, b] = hexToRgb(color)
  return {
    background: `radial-gradient(circle,rgba(${r}, ${g}, ${b}, 0.7) 0%, rgba(${Math.round(r * 0.4)}, ${Math.round(g * 0.4)}, ${Math.round(b * 0.4)}, 0.7) 100%)`,
    borderColor: `rgb(${r},${g},${b})`,
  }
}

export function createDraft(game?: LibraryGame): CardDraft {
  return {
    cardDate: game
      ? isCardDate(game.cardDate)
        ? game.cardDate
        : cardCreationDate(game.uid)
      : '',
    title: game?.title ?? '',
    year: String(game?.year ?? ''),
    achievements: String(game?.achievements ?? ''),
    maxachievements: String(game?.maxachievements ?? ''),
    hours: String(game?.hours ?? ''),
    score: game?.score ?? 'N/A',
    imglink: game?.imglink ?? '',
    imgStyle: game?.imgstyle[0] ?? '',
    imgPos: game?.imgstyle[1] ?? '',
    color: game ? rgbToHex(game.background) : '#000000',
    desc: game?.desc ?? '',
    contentKind:
      game?.contentKind === 'dlc' || game?.contentKind === 'demo'
        ? game.contentKind
        : '',
    earlyAccess: game?.earlyAccess === true,
    status: isGameStatus(game?.status) ? game.status : '',
    completedManually: game?.completedManually === true,
  }
}

export function toCardValues(draft: CardDraft, editing: boolean): CardValues {
  return {
    cardDate:
      editing && isCardDate(draft.cardDate) ? draft.cardDate : undefined,
    title: draft.title,
    year: draft.year,
    achievements: editing
      ? draft.achievements
      : Math.max(0, Number(draft.achievements)),
    maxachievements: editing
      ? draft.maxachievements
      : Number(draft.maxachievements),
    hours: draft.hours,
    score: draft.score,
    imglink: draft.imglink,
    imgstyle: [
      draft.imgStyle || 'object-fill',
      draft.imgPos || 'object-center',
    ],
    background: hexToRgb(draft.color),
    desc: draft.desc,
    contentKind: draft.contentKind || undefined,
    earlyAccess: draft.earlyAccess || undefined,
    status: draft.status || undefined,
    completedManually:
      (Number(draft.maxachievements) <= 0 && draft.completedManually) ||
      undefined,
  }
}
