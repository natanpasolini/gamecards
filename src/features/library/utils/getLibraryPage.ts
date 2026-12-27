
import { isComplete } from './isComplete'
import { cardCreationDate, isCardDate } from './cardDate'
import { isGameStatus, type LibraryGame } from '../types/library'

type ProgressFilters = { name?: string; status?: string; completion?: string }

function searchableTitle(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase('pt-BR')
}

function getCardDate(game: LibraryGame) {
  return isCardDate(game.cardDate)
    ? game.cardDate
    : cardCreationDate(game.uid)
}

function compareCardsByDate(a: LibraryGame, b: LibraryGame) {
  const dateA = getCardDate(a)
  const dateB = getCardDate(b)

  // Datas mais recentes primeiro.
  const dateComparison = dateB.localeCompare(dateA)

  if (dateComparison !== 0) return dateComparison

  // Em caso de empate, IDs mais recentes primeiro.
  return String(b.uid).localeCompare(String(a.uid), undefined, {
    numeric: true,
  })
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
    games: [...matches]
      .sort(compareCardsByDate)
      .slice((currentPage - 1) * pageSize, currentPage * pageSize),
  }
}
