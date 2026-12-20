import type { PresetBackup } from '../library/types/legacy'

type PresetDraft = { original?: string; name: string; color: string }

export function updatePreset(presets: PresetBackup, draft: PresetDraft) {
  const name = draft.name.trim()
  if (!name)
    return { ok: false, message: 'Digite um nome para o preset.' } as const
  if (name !== draft.original && Object.hasOwn(presets, name)) {
    return { ok: false, message: 'Já existe um preset com esse nome.' } as const
  }

  if (draft.original === undefined) {
    return { ok: true, presets: { ...presets, [name]: draft.color } } as const
  }
  if (!Object.hasOwn(presets, draft.original)) {
    return {
      ok: false,
      message: 'O preset original não está mais disponível.',
    } as const
  }
  return {
    ok: true,
    presets: Object.fromEntries(
      Object.entries(presets).map(([key, color]) => [
        key === draft.original ? name : key,
        key === draft.original ? draft.color : color,
      ]),
    ),
  } as const
}
