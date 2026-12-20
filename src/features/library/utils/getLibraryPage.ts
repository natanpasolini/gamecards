import type { LibraryGame } from '../types/library'

export function getLibraryPage(
  games: readonly LibraryGame[],
  year: string,
  score: string,
  page: number,
  pageSize: number,
) {
  const matches = games.filter(
    (game) =>
      (!year || String(game.year) === year) && (!score || game.score === score),
  )
  return {
    totalPages: Math.ceil(matches.length / pageSize),
    games: matches.reverse().slice((page - 1) * pageSize, page * pageSize),
  }
}
