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
}

export type CardMode = 'default' | 'edit' | 'trash'

export type LibraryActions = {
  mode: CardMode
  create: () => void
  edit: (uid: LibraryGame['uid']) => void
  remove: (uid: LibraryGame['uid']) => void
}
