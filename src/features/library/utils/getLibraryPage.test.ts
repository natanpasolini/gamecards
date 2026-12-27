import { expect, it } from 'vitest'
import type { LibraryGame } from '../types/library'
import { getLibraryPage } from './getLibraryPage'

const game: LibraryGame = {
  uid: 1,
  title: 'Primeiro',
  year: 2024,
  achievements: 1,
  maxachievements: 2,
  hours: 10,
  score: 'A',
  imglink: '',
  imgstyle: ['object-fill', 'object-center'],
  background: [93, 42, 155],
  desc: '',
}
const games = [
  game,
  { ...game, uid: 2, title: 'Segundo', year: '2024' },
  { ...game, uid: 3, title: 'Terceiro', score: 'S' },
]

it('combines filters and paginates in reverse insertion order without changing the backup order', () => {
  expect(getLibraryPage(games, '2024', 'A', 1, 1)).toEqual({
    totalPages: 2,
    games: [games[1]],
  })
  expect(getLibraryPage(games, '2024', 'A', 2, 1)).toEqual({
    totalPages: 2,
    games: [games[0]],
  })
  expect(games.map(({ uid }) => uid)).toEqual([1, 2, 3])
})

it('has no pages when there are no matches or the library is empty', () => {
  expect(getLibraryPage(games, '2024', 'D', 1, 6)).toEqual({
    totalPages: 0,
    games: [],
  })
  expect(getLibraryPage([], '', '', 1, 6)).toEqual({ totalPages: 0, games: [] })
})

it('combines accent-insensitive name search, status and both ways to reach 100%', () => {
  const manual = {
    ...game,
    title: 'Ação',
    maxachievements: '0',
    completedManually: true,
    status: 'completed',
  } satisfies LibraryGame
  const automatic = {
    ...manual,
    uid: 2,
    maxachievements: '2',
    achievements: '2',
    completedManually: undefined,
  }
  const incomplete = {
    ...manual,
    uid: 3,
    maxachievements: '2',
    achievements: '1',
  }
  const legacy = { ...automatic, uid: 4, status: undefined }
  expect(
    getLibraryPage([manual, automatic, incomplete, legacy], '2024', 'A', 1, 6, {
      name: ' ACAO ',
      status: 'completed',
      completion: 'complete',
    }).games,
  ).toEqual([automatic, manual])
  expect(
    getLibraryPage([manual, legacy], '', '', 1, 6, { status: 'none' }).games,
  ).toEqual([legacy])
})

it('filters by any combination of game, DLC, demo and Early Access checkboxes', () => {
  const baseGame = { ...game, uid: 1, title: 'Jogo Base' }
  const earlyGame = {
    ...game,
    uid: 2,
    title: 'Jogo EA',
    earlyAccess: true,
  }
  const dlc = {
    ...game,
    uid: 3,
    title: 'DLC',
    contentKind: 'dlc' as const,
  }
  const earlyDlc = {
    ...game,
    uid: 4,
    title: 'DLC EA',
    contentKind: 'dlc' as const,
    earlyAccess: true,
  }
  const demo = {
    ...game,
    uid: 5,
    title: 'Demo',
    contentKind: 'demo' as const,
  }
  const items = [baseGame, earlyGame, dlc, earlyDlc, demo]
  const ids = (types: ('game' | 'dlc' | 'demo' | 'earlyAccess')[]) =>
    getLibraryPage(items, '', '', 1, 10, { types })
      .games.map(({ uid }) => uid)
      .sort()

  expect(ids([])).toEqual([1, 2, 3, 4, 5])
  expect(ids(['game'])).toEqual([1, 2])
  expect(ids(['dlc'])).toEqual([3, 4])
  expect(ids(['demo'])).toEqual([5])
  expect(ids(['earlyAccess'])).toEqual([2, 4])
  expect(ids(['game', 'demo'])).toEqual([1, 2, 5])
  expect(ids(['game', 'dlc'])).toEqual([1, 2, 3, 4])
  expect(ids(['dlc', 'earlyAccess'])).toEqual([2, 3, 4])
})
