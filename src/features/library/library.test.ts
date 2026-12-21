import { expect, it } from 'vitest'
import { normalizeBackup, readLegacyLibrary } from './services/legacyStorage'
import { formatGameCount } from './utils/formatGameCount'

function storage(values: Record<string, string>) {
  return { getItem: (key: string) => values[key] ?? null }
}

const oldGame = {
  title: 'Jogo antigo',
  year: '2024',
  achievements: '1',
  maxachievements: '2',
  hours: '3',
  score: 'A',
  imglink: null,
  extra: 'do backup',
}

it('keeps legacy identifiers, extra fields and presets', () => {
  const game = { ...oldGame, uid: 42 }
  const presets = { default: '#542989' }
  expect(
    readLegacyLibrary(
      storage({
        gamelist_db: JSON.stringify([game]),
        presets: JSON.stringify(presets),
      }),
    ),
  ).toMatchObject({ status: 'ready', saved: { games: [game], presets } })
})

it('distinguishes first access, an empty collection and presets-only storage', () => {
  expect(readLegacyLibrary(storage({}))).toEqual({
    status: 'ready',
    saved: null,
  })
  expect(readLegacyLibrary(storage({ gamelist_db: '[]' }))).toMatchObject({
    status: 'ready',
    saved: { games: [] },
  })
  expect(
    readLegacyLibrary(storage({ presets: '{"ver":"#542989"}' })),
  ).toMatchObject({
    status: 'ready',
    saved: { games: [], presets: { ver: '#542989' } },
  })
})

it('reports only the damaged sections and retains their original text', () => {
  expect(
    readLegacyLibrary(storage({ gamelist_db: '[', presets: '{}' })),
  ).toEqual({
    status: 'recovery',
    damaged: [{ kind: 'db', raw: '[' }],
  })
  expect(
    readLegacyLibrary(storage({ gamelist_db: '[]', presets: '{"ver":null}' })),
  ).toEqual({
    status: 'recovery',
    damaged: [{ kind: 'presets', raw: '{"ver":null}' }],
  })
})

it('reports unavailable storage without treating it as empty', () => {
  expect(
    readLegacyLibrary({
      getItem: () => {
        throw new Error('Blocked')
      },
    }),
  ).toEqual({ status: 'unavailable' })
})

it('keeps the two original counter states', () => {
  expect(formatGameCount()).toBe('0 jogos!')
  expect(formatGameCount(0)).toBe('0 JOGOS!')
  expect(formatGameCount(12)).toBe('12 JOGOS!')
})

it('fills legacy defaults and assigns distinct IDs while keeping existing data', () => {
  const existing = { ...oldGame, uid: 42, desc: 'Descrição' }
  const [first, second, saved] = normalizeBackup([oldGame, oldGame, existing])
  expect(first.uid).not.toBe(second.uid)
  expect(first).toMatchObject({
    ...oldGame,
    background: [93, 42, 155],
    imgstyle: ['object-fill', 'object-center'],
  })
  expect(saved).toMatchObject(existing)
  expect(oldGame).not.toHaveProperty('uid')
})

it('preserves the first occurrence and reassigns repeated IDs without dropping games', () => {
  const games = [
    { ...oldGame, uid: 42, title: 'First' },
    { ...oldGame, uid: '42', title: 'Second' },
    { ...oldGame, uid: 43, title: 'Third' },
  ]
  const normalized = normalizeBackup(games)
  expect(normalized.map((game) => game.title)).toEqual([
    'First',
    'Second',
    'Third',
  ])
  expect(normalized[0].uid).toBe(42)
  expect(normalized[2].uid).toBe(43)
  expect(new Set(normalized.map((game) => String(game.uid))).size).toBe(3)
  expect(games[1].uid).toBe('42')
})

it('marks legacy games as completed and preserves explicit statuses on reload', () => {
  const [legacy, unassigned, playing, backlog] = normalizeBackup([
    oldGame,
    { ...oldGame, status: null },
    { ...oldGame, status: 'playing' },
    { ...oldGame, status: 'backlog' },
  ])
  expect(legacy).toMatchObject({
    status: 'completed',
    achievements: '1',
    maxachievements: '2',
  })
  expect(unassigned.status).toBeNull()
  expect(playing.status).toBe('playing')
  expect(backlog.status).toBeNull()
  const games = [legacy, unassigned, playing, backlog]
  expect(
    readLegacyLibrary(storage({ gamelist_db: JSON.stringify(games) })),
  ).toEqual({ status: 'ready', saved: { games, presets: undefined } })
})
