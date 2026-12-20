import { expect, it } from 'vitest'
import { updatePreset } from './updatePreset'

it('creates a named color and preserves existing presets', () => {
  expect(
    updatePreset({ Roxo: '#542989' }, { name: ' Azul ', color: '#336699' }),
  ).toEqual({
    ok: true,
    presets: { Roxo: '#542989', Azul: '#336699' },
  })
})

it('edits a preset name and color without overwriting another', () => {
  const presets = { Roxo: '#542989', Azul: '#336699' }
  expect(
    updatePreset(presets, {
      original: 'Roxo',
      name: 'Violeta',
      color: '#000000',
    }),
  ).toEqual({
    ok: true,
    presets: { Violeta: '#000000', Azul: '#336699' },
  })
  expect(
    updatePreset(presets, { original: 'Roxo', name: 'Azul', color: '#542989' })
      .ok,
  ).toBe(false)
  expect(updatePreset(presets, { name: '  ', color: '#542989' }).ok).toBe(false)
})
