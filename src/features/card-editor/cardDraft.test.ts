import { expect, it } from 'vitest'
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
