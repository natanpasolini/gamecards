import { afterEach, expect, it, vi } from 'vitest'
import { searchSteamCovers } from './steamCovers'

afterEach(() => vi.unstubAllGlobals())

it('encodes the Steam query and returns a cover URL for each valid result', async () => {
  const fetchMock = vi.fn().mockResolvedValue(
    Response.json({
      contents: JSON.stringify({
        total: 2,
        items: [{ id: 620, name: 'Portal 2' }, { id: 'invalid' }],
      }),
    }),
  )
  vi.stubGlobal('fetch', fetchMock)
  await expect(
    searchSteamCovers('Portal 2 & DLC', new AbortController().signal),
  ).resolves.toEqual([
    {
      id: 620,
      name: 'Portal 2',
      url: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/620/header.jpg',
    },
  ])
  const search = new URL(fetchMock.mock.calls[0][0].searchParams.get('url'))
  expect(search.searchParams.get('term')).toBe('Portal 2 & DLC')
})

it('reports an upstream error so the modal can leave the loading state', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(new Response(null, { status: 503 })),
  )
  await expect(
    searchSteamCovers('Portal 2', new AbortController().signal),
  ).rejects.toThrow('Falha ao consultar a Steam')
})
