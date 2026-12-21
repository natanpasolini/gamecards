export const steamGridDbKeyUrl =
  'https://www.steamgriddb.com/profile/preferences/api'
const storageKey = 'gamecards.steamgriddb.key'
const gateway = import.meta.env.DEV
  ? '/steamgriddb-api'
  : import.meta.env.VITE_STEAMGRIDDB_GATEWAY?.replace(/\/+$/, '')

export function readSteamGridDbKey() {
  try {
    const saved = localStorage.getItem(storageKey)
    return {
      key: saved ?? sessionStorage.getItem(storageKey) ?? '',
      remember: saved !== null,
    }
  } catch {
    return { key: '', remember: false }
  }
}

export function storeSteamGridDbKey(key: string, remember: boolean) {
  if (key && remember) localStorage.setItem(storageKey, key)
  else localStorage.removeItem(storageKey)
  if (key && !remember) sessionStorage.setItem(storageKey, key)
  else sessionStorage.removeItem(storageKey)
}

export type GridGame = { id: number; name: string }
export type GridCover = {
  id: number
  url: string
  thumb?: string
  width?: number
  height?: number
}
export type GridFormat = 'wide' | 'tall'

async function request<T>(
  path: string,
  key: string,
  signal?: AbortSignal,
): Promise<T[]> {
  if (!gateway)
    throw new Error(
      'A integração ainda não está disponível nesta versão do site.',
    )
  if (!import.meta.env.DEV && !gateway.startsWith('https://'))
    throw new Error('O endereço da integração precisa usar HTTPS.')
  const timeout = AbortSignal.timeout(12000)
  const response = await fetch(gateway + path, {
    headers: { Authorization: 'Bearer ' + key },
    credentials: 'omit',
    redirect: 'error',
    cache: 'no-store',
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
  if (response.status === 401 || response.status === 403)
    throw new Error('A chave foi recusada pelo SteamGridDB.')
  if (response.status === 429)
    throw new Error('Limite de consultas atingido. Tente mais tarde.')
  if (!response.ok) throw new Error('Não foi possível consultar o SteamGridDB.')
  const result = await response.json()
  if (result.success !== true || !Array.isArray(result.data))
    throw new Error('Resposta inesperada do SteamGridDB.')
  return result.data
}

export async function searchGridGames(
  name: string,
  key: string,
  signal?: AbortSignal,
) {
  const games = await request<GridGame>(
    '/search/autocomplete/' + encodeURIComponent(name),
    key,
    signal,
  )
  return games.filter(
    (game) =>
      game && Number.isSafeInteger(game.id) && typeof game.name === 'string',
  )
}

function isHttpsUrl(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    URL.canParse(value) &&
    new URL(value).protocol === 'https:'
  )
}

export async function listGridCovers(
  id: number,
  format: GridFormat,
  key: string,
  signal?: AbortSignal,
) {
  const dimensions =
    format === 'wide' ? '460x215,920x430' : '600x900,660x930,342x482'
  const query = new URLSearchParams({
    dimensions,
    nsfw: 'false',
    humor: 'false',
  })
  const covers = await request<GridCover>(
    '/grids/game/' + id + '?' + query,
    key,
    signal,
  )
  return covers
    .filter(
      (cover) =>
        cover && Number.isSafeInteger(cover.id) && isHttpsUrl(cover.url),
    )
    .map((cover) => ({
      ...cover,
      thumb: isHttpsUrl(cover.thumb) ? cover.thumb : cover.url,
    }))
}
