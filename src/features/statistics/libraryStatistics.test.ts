import { expect, it } from 'vitest'
import { normalizeBackup } from '../library/services/legacyStorage'
import { parseGameBackup } from '../library/services/backupFormat'
import { getLibraryStatistics } from './libraryStatistics'

it('counts a removed status as unassigned and shares the completion rules with the library', () => {
  const base = {
    title: 'Jogo',
    year: 2024,
    hours: '15.5',
    achievements: 5,
    maxachievements: 5,
    score: 'SS',
    imglink: '',
    status: 'backlog',
  }
  const games = normalizeBackup(
    parseGameBackup(
      JSON.stringify([
        { ...base, uid: 1 },
        {
          ...base,
          uid: 2,
          title: 'Outro jogo',
          status: 'completed',
          hours: '22',
          score: 'N/A',
          achievements: 0,
          maxachievements: 0,
          completedManually: true,
        },
        {
          ...base,
          uid: 3,
          status: 'playing',
          hours: 'inválidas',
          score: 'B',
          achievements: 2,
          completedManually: true,
        },
      ]),
    ),
  )
  expect(games[0].status).toBeNull()
  const stats = getLibraryStatistics(games)
  expect(stats).toMatchObject({
    total: 3,
    totalHours: 37.5,
    complete: 2,
    completed: 1,
    noScore: 1,
  })
  expect(stats.statuses).toContainEqual({ label: 'Sem status', count: 1 })
  expect(stats.scores).toContainEqual({ score: 'SS', count: 1 })
  expect(stats.mostPlayed.map(({ game }) => game.uid)).toEqual([2, 1])
})
