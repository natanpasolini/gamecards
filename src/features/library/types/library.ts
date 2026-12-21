export type CardContentKind = 'dlc' | 'demo'

export const gameStatuses = {
  backlog: 'Quero jogar',
  playing: 'Jogando',
  paused: 'Pausado',
  completed: 'Concluído',
  abandoned: 'Abandonado',
} as const

export type GameStatus = keyof typeof gameStatuses

export function isGameStatus(value: unknown): value is GameStatus {
  return typeof value === 'string' && Object.hasOwn(gameStatuses, value)
}

export type LibraryGame = {
  uid: number | string
  cardDate?: string
  title: string
  year: number | string
  achievements: number | string
  maxachievements: number | string
  hours: number | string
  score: string
  imglink: string | null
  imgstyle: string[]
  background: [number | string, number | string, number | string]
  desc: string
  contentKind?: CardContentKind
  earlyAccess?: boolean
  status?: GameStatus
  completedManually?: boolean
}

export type CardSelectionMode = 'view' | 'edit' | 'delete'

export type LibraryActions = {
  create: () => void
  edit: (uid: LibraryGame['uid']) => void
  remove: (uid: LibraryGame['uid']) => void
}
