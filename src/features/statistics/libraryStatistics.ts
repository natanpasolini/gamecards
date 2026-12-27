import {
  gameStatuses,
  isGameStatus,
  type LibraryGame,
} from '../library/types/library'
import { isComplete } from '../library/utils/isComplete'

const scores = ['SSS', 'SS', 'S', 'A', 'B', 'C', 'D'] as const

export function getLibraryStatistics(games: readonly LibraryGame[]) {
  const byStatus = new Map<string, number>()
  const byScore = new Map<string, number>()
  const timePlayed: { game: LibraryGame; hours: number }[] = []
  let totalHours = 0
  let complete = 0
  let noStatus = 0
  let noScore = 0
  let gameCount = 0
  let dlcCount = 0
  let demoCount = 0
  let earlyAccessCount = 0

  for (const game of games) {
    if (game.contentKind === 'dlc') dlcCount++
    else if (game.contentKind === 'demo') demoCount++
    else gameCount++

    if (game.earlyAccess === true) earlyAccessCount++

    const hours = Number(game.hours)
    if (Number.isFinite(hours) && hours > 0) {
      totalHours += hours
      timePlayed.push({ game, hours })
    }
    if (isComplete(game)) complete++
    if (isGameStatus(game.status))
      byStatus.set(game.status, (byStatus.get(game.status) ?? 0) + 1)
    else noStatus++

    if (scores.some((score) => score === game.score))
      byScore.set(game.score, (byScore.get(game.score) ?? 0) + 1)
    else noScore++
  }

  return {
    total: games.length,
    byType: {
      games: gameCount,
      dlcs: dlcCount,
      demos: demoCount,
      earlyAccess: earlyAccessCount,
    },
    totalHours,
    completed: byStatus.get('completed') ?? 0,
    complete,
    statuses: [
      ...Object.entries(gameStatuses).map(([key, label]) => ({
        label,
        count: byStatus.get(key) ?? 0,
      })),
      { label: 'Sem status', count: noStatus },
    ],
    scores: scores.map((score) => ({ score, count: byScore.get(score) ?? 0 })),
    noScore,
    mostPlayed: timePlayed.sort((a, b) => b.hours - a.hours).slice(0, 3),
  }
}
