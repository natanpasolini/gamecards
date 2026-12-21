import { afterEach, expect, it, vi } from 'vitest'
import { listGridCovers, searchGridGames } from './steamGridDb'

afterEach(() => vi.unstubAllGlobals())

it('encodes the game name and sends the key in the authorization header', async () => {
  const fetch = vi.fn().mockResolvedValue(
    Response.json({
      success: true,
      data: [
        { id: 42, name: 'Portal 2' },
        { id: 'invalid', name: 'Invalid' },
      ],
    }),
  )
  vi.stubGlobal('fetch', fetch)
  await expect(searchGridGames('Portal 2 & DLC', 'test-key')).resolves.toEqual([
    { id: 42, name: 'Portal 2' },
  ])
  expect(fetch).toHaveBeenCalledWith(
    '/steamgriddb-api/search/autocomplete/Portal%202%20%26%20DLC',
    expect.objectContaining({
      headers: { Authorization: 'Bearer test-key' },
      redirect: 'error',
    }),
  )
})

it('requests the selected format and skips covers with insecure URLs', async () => {
  const fetch = vi.fn().mockResolvedValue(
    Response.json({
      success: true,
      data: [
        { id: 1, url: 'https://cdn.example/1.png' },
        { id: 2, url: 'http://cdn.example/2.png' },
      ],
    }),
  )
  vi.stubGlobal('fetch', fetch)
  await expect(listGridCovers(42, 'wide', 'test-key')).resolves.toEqual([
    {
      id: 1,
      url: 'https://cdn.example/1.png',
      thumb: 'https://cdn.example/1.png',
    },
  ])
  expect(fetch.mock.calls[0][0]).toContain('dimensions=460x215%2C920x430')
})
