import { expect, it } from 'vitest'
import { parseGameBackup } from '../library/services/backupFormat'
import { normalizeBackup } from '../library/services/legacyStorage'
import { createDraft, toCardValues } from './cardDraft'

it('keeps the backup format when turning a draft into a new card', () => {
  const draft = {
    ...createDraft(),
    title: 'Jogo',
    year: '2025',
    hours: '12.5',
    achievements: '5',
    maxachievements: '5',
    color: '#336699',
  }
  expect(toCardValues(draft, false)).toEqual({
    status: null,
    title: 'Jogo',
    year: '2025',
    hours: '12.5',
    achievements: 5,
    maxachievements: 5,
    score: 'N/A',
    background: [51, 102, 153],
    imglink: '',
    imgstyle: ['object-fill', 'object-center'],
    desc: '',
  })
})

it('loads older numeric fields and preserves the image and color settings on edit', () => {
  const values = toCardValues(
    {
      ...createDraft(),
      year: '2024',
      imgStyle: 'object-cover',
      imgPos: 'object-right',
      color: '#542989',
    },
    false,
  )
  const draft = createDraft({ ...values, uid: 42, year: 2024, hours: 12 })
  expect(toCardValues(draft, true)).toMatchObject({
    year: '2024',
    hours: '12',
    background: [84, 41, 137],
    imgstyle: ['object-cover', 'object-right'],
  })
})

it('restores badge choices and can clear them when editing an existing card', () => {
  const saved = toCardValues(
    { ...createDraft(), contentKind: 'dlc', earlyAccess: true },
    false,
  )
  expect(saved).toMatchObject({ contentKind: 'dlc', earlyAccess: true })
  const draft = createDraft({ ...saved, uid: 42 })
  expect(draft).toMatchObject({ contentKind: 'dlc', earlyAccess: true })
  const cleared = toCardValues(
    { ...draft, contentKind: '', earlyAccess: false },
    true,
  )
  expect(
    JSON.parse(JSON.stringify({ ...saved, ...cleared })),
  ).not.toHaveProperty('contentKind')
  expect(
    JSON.parse(JSON.stringify({ ...saved, ...cleared })),
  ).not.toHaveProperty('earlyAccess')
})

it('round-trips optional progress through backups and clears manual completion when achievements are added', () => {
  const values = toCardValues(
    { ...createDraft(), status: 'completed', completedManually: true },
    false,
  )
  const [restored] = normalizeBackup(
    parseGameBackup(JSON.stringify([{ ...values, uid: 42 }])),
  )
  const draft = createDraft(restored)
  expect(draft).toMatchObject({ status: 'completed', completedManually: true })
  expect(
    toCardValues({ ...draft, maxachievements: '5' }, true).completedManually,
  ).toBeUndefined()
  expect(createDraft()).toMatchObject({ status: '', completedManually: false })
})

it('uses the creation date for older cards and restores it when a custom date is cleared', () => {
  const uid = String(new Date(2024, 1, 29, 12).getTime())
  const original = { ...toCardValues(createDraft(), false), uid }
  expect(createDraft(original).cardDate).toBe('2024-02-29')

  const edited = toCardValues(
    { ...createDraft(original), cardDate: '2025-03-01' },
    true,
  )
  const [restored] = normalizeBackup(
    parseGameBackup(JSON.stringify([{ ...original, ...edited }])),
  )
  expect(restored.uid).toBe(uid)
  expect(createDraft(restored).cardDate).toBe('2025-03-01')

  const cleared = toCardValues({ ...createDraft(restored), cardDate: '' }, true)
  expect(createDraft({ ...restored, ...cleared }).cardDate).toBe('2024-02-29')
  expect(createDraft({ ...restored, cardDate: '2025-02-29' }).cardDate).toBe(
    '2024-02-29',
  )
})
