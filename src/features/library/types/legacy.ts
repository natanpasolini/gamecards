import type { LibraryGame } from './library'

export type LegacyStorage = Pick<Storage, 'getItem'>
type LegacyFields = 'uid' | 'desc' | 'imgstyle' | 'background'
export type GameBackup = Omit<LibraryGame, LegacyFields> & {
  uid?: LibraryGame['uid'] | null
  desc?: string | null
  imgstyle?: string[] | '' | null
  background?: LibraryGame['background'] | '' | null
}
export type PresetBackup = Record<string, string>
