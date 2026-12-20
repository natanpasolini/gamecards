import type { GameBackup, PresetBackup } from '../library/types/legacy'

export type BackupKind = 'db' | 'presets'

import {
  parseGameBackup,
  parsePresetBackup,
} from '../library/services/backupFormat'

export { parseGameBackup, parsePresetBackup }

export type BackupReview =
  | { kind: 'db'; values: GameBackup[] }
  | { kind: 'presets'; values: PresetBackup }

export function prepareBackup(kind: BackupKind, text: string): BackupReview {
  return kind === 'db'
    ? { kind, values: parseGameBackup(text) }
    : { kind, values: parsePresetBackup(text) }
}

export function backupCount(backup: BackupReview) {
  return backup.kind === 'db'
    ? backup.values.length
    : Object.keys(backup.values).length
}

export function duplicateGameIdCount(games: readonly GameBackup[]) {
  const seen = new Set<string>()
  return games.reduce((duplicates, game) => {
    if (game.uid == null || game.uid === '') return duplicates
    const id = String(game.uid)
    if (seen.has(id)) return duplicates + 1
    seen.add(id)
    return duplicates
  }, 0)
}

export function downloadBackup(
  kind: BackupKind,
  values: GameBackup[] | PresetBackup,
) {
  downloadBackupText(kind, JSON.stringify(values, null, 2))
}

export function downloadBackupText(
  kind: BackupKind,
  text: string,
  raw = false,
) {
  const blob = new Blob([text], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `gamecards_${kind}${raw ? '_recuperacao' : ''}.json`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
