export type CardContentKind = 'dlc' | 'demo'

export type LibraryGame = {
  uid: number | string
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
}

export type CardSelectionMode = 'view' | 'edit' | 'delete'

export type LibraryActions = {
  create: () => void
  edit: (uid: LibraryGame['uid']) => void
  remove: (uid: LibraryGame['uid']) => void
}
