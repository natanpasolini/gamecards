import type { LibraryGame } from '../types/library'

export function isComplete(game: LibraryGame) {
  const total = Number(game.maxachievements)
  return total > 0
    ? Number(game.achievements) === total
    : game.completedManually === true
}
