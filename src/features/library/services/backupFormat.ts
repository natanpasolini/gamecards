import type { GameBackup, PresetBackup } from '../types/legacy'

function parseJson(text: string): unknown {
  return JSON.parse(text.replace(/^\uFEFF/, ''))
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isTextOrNumber(value: unknown) {
  return (
    typeof value === 'string' ||
    (typeof value === 'number' && Number.isFinite(value))
  )
}

function isLegacyGame(value: unknown): value is GameBackup {
  if (!isRecord(value)) return false
  return (
    typeof value.title === 'string' &&
    typeof value.score === 'string' &&
    (typeof value.imglink === 'string' || value.imglink === null) &&
    ['year', 'achievements', 'maxachievements', 'hours'].every((key) =>
      isTextOrNumber(value[key]),
    ) &&
    (value.uid == null || isTextOrNumber(value.uid)) &&
    (value.desc == null || typeof value.desc === 'string') &&
    (value.imgstyle == null ||
      value.imgstyle === '' ||
      (Array.isArray(value.imgstyle) &&
        value.imgstyle.every((item) => typeof item === 'string'))) &&
    (value.background == null ||
      value.background === '' ||
      (Array.isArray(value.background) &&
        value.background.length === 3 &&
        value.background.every(
          (item) =>
            typeof item === 'number' ||
            (typeof item === 'string' &&
              item.trim() !== '' &&
              Number.isFinite(Number(item))),
        )))
  )
}

export function parseGameBackup(text: string): GameBackup[] {
  const value = parseJson(text)
  if (!Array.isArray(value) || !value.every(isLegacyGame))
    throw new Error('Backup de jogos inválido')
  return value
}

export function parsePresetBackup(text: string): PresetBackup {
  const value = parseJson(text)
  if (
    !isRecord(value) ||
    !Object.values(value).every((color) => typeof color === 'string')
  ) {
    throw new Error('Backup de presets inválido')
  }
  return value as PresetBackup
}
