import { isGameStatus, type LibraryGame } from '../types/library'

type ProgressFilters = { name?: string; status?: string; completion?: string }

function searchableTitle(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase('pt-BR')
}

function isComplete(game: LibraryGame) {
  const total = Number(game.maxachievements)
  return total > 0
    ? Number(game.achievements) === total
    : game.completedManually === true
}

export function getLibraryPage(
  games: readonly LibraryGame[],
  year: string,
  score: string,
  page: number,
  pageSize: number,
  { name = '', status = '', completion = '' }: ProgressFilters = {},
) {
  const query = searchableTitle(name.trim())
  const matches = games.filter(
    (game) =>
      (!year || String(game.year) === year) &&
      (!score || game.score === score) &&
      (!query || searchableTitle(game.title).includes(query)) &&
      (!status ||
        (status === 'none'
          ? !isGameStatus(game.status)
          : game.status === status)) &&
      (!completion || isComplete(game) === (completion === 'complete')),
  )
  const totalPages = Math.ceil(matches.length / pageSize)
  const currentPage = Math.min(page, Math.max(1, totalPages))
  return {
    totalPages,
    games: matches
      .reverse()
      .slice((currentPage - 1) * pageSize, currentPage * pageSize),
  }
}
