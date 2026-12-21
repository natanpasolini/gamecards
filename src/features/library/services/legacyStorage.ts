import { isCardDate } from '../utils/cardDate'
import { parseGameBackup, parsePresetBackup } from './backupFormat'
import type { GameBackup, LegacyStorage, PresetBackup } from '../types/legacy'
import { isGameStatus, type LibraryGame } from '../types/library'

const gamesKey = 'gamelist_db'
const presetsKey = 'presets'

export type SavedLibrary = { games: LibraryGame[]; presets?: PresetBackup }
export type DamagedBackup = { kind: 'db' | 'presets'; raw: string }
export type LibraryStartup =
  | { status: 'ready'; saved: SavedLibrary | null }
  | { status: 'recovery'; damaged: DamagedBackup[] }
  | { status: 'unavailable' }

export function readLegacyLibrary(storage: LegacyStorage): LibraryStartup {
  try {
    const rawGames = storage.getItem(gamesKey)
    const rawPresets = storage.getItem(presetsKey)
    if (rawGames === null && rawPresets === null)
      return { status: 'ready', saved: null }

    const damaged: DamagedBackup[] = []
    let games: LibraryGame[] = []
    let presets: PresetBackup | undefined
    if (rawGames !== null) {
      try {
        games = normalizeBackup(parseGameBackup(rawGames))
      } catch {
        damaged.push({ kind: 'db', raw: rawGames })
      }
    }
    if (rawPresets !== null) {
      try {
        presets = parsePresetBackup(rawPresets)
      } catch {
        damaged.push({ kind: 'presets', raw: rawPresets })
      }
    }
    return damaged.length
      ? { status: 'recovery', damaged }
      : { status: 'ready', saved: { games, presets } }
  } catch {
    return { status: 'unavailable' }
  }
}

export function nextGameId(games: readonly GameBackup[]) {
  const used = new Set(games.map(({ uid }) => String(uid)))
  let id = Date.now()
  while (used.has(String(id))) id++
  return id
}

export function normalizeBackup(games: readonly GameBackup[]): LibraryGame[] {
  const used = new Set(games.map(({ uid }) => String(uid)))
  const seen = new Set<string>()
  let next = Date.now()
  return games.map(({ status, completedManually, cardDate, ...game }) => {
    let uid = game.uid
    if (uid == null || uid === '' || seen.has(String(uid))) {
      while (used.has(String(next))) next++
      uid = next++
    }
    seen.add(String(uid))
    return {
      ...game,
      ...(isCardDate(cardDate) && { cardDate }),
      status:
        status === undefined
          ? 'completed'
          : isGameStatus(status)
            ? status
            : null,
      ...(completedManually === true && { completedManually }),
      uid,
      background: game.background || [93, 42, 155],
      imgstyle: game.imgstyle || ['object-fill', 'object-center'],
      desc:
        game.desc ?? 'Adicione uma descrição a este gamecard no modo editar!',
    }
  })
}

export function persistGames(games: readonly LibraryGame[]) {
  localStorage.setItem(gamesKey, JSON.stringify(games))
}

export function persistPresets(presets: PresetBackup) {
  localStorage.setItem(presetsKey, JSON.stringify(presets))
}

export function readBrowserLibrary(): LibraryStartup {
  try {
    const result = readLegacyLibrary(localStorage)
    if (result.status !== 'ready' || !result.saved) return result

    // Gravar apenas normalizações necessárias de uma biblioteca válida.
    const rawGames = localStorage.getItem(gamesKey)
    if (
      rawGames !== null &&
      JSON.stringify(parseGameBackup(rawGames)) !==
        JSON.stringify(result.saved.games)
    ) {
      try {
        persistGames(result.saved.games)
      } catch {
        // Uma gravação recusada não impede a leitura ou exportação dos jogos.
      }
    }
    return result
  } catch {
    return { status: 'unavailable' }
  }
}
