import { expect, it } from 'vitest'
import { parseGameBackup, parsePresetBackup } from './backups'

const game = {
  title: 'Jogo antigo',
  year: '2024',
  achievements: 3,
  maxachievements: '5',
  hours: '12.5',
  score: 'A',
  imglink: '',
  extra: { source: 'backup' },
}

it('accepts the old game format and preserves optional and extra fields', () => {
  expect(parseGameBackup('\uFEFF' + JSON.stringify([game]))).toEqual([game])
  expect(parseGameBackup('[]')).toEqual([])
})

it('rejects an entire invalid backup before returning any games', () => {
  expect(() => parseGameBackup(JSON.stringify([game, null]))).toThrow()
  expect(() =>
    parseGameBackup(JSON.stringify([{ ...game, imgstyle: {} }])),
  ).toThrow()
  expect(() => parseGameBackup('{"default":"#542989"}')).toThrow()
})

it('restores named presets and rejects values that are not strings', () => {
  expect(parsePresetBackup('{"default":"#542989","ver":"#ff0000"}')).toEqual({
    default: '#542989',
    ver: '#ff0000',
  })
  expect(() => parsePresetBackup('{"invalid":null}')).toThrow()
})
