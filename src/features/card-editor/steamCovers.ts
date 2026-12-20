export type SteamCover = { id: number; name: string; url: string }

export async function searchSteamCovers(
  query: string,
  signal: AbortSignal,
): Promise<SteamCover[]> {
  const search = new URL('https://store.steampowered.com/api/storesearch')
  search.search = new URLSearchParams({
    term: query,
    l: 'brazilian',
    cc: 'BR',
  }).toString()
  const proxy = new URL('https://allorigins.hexlet.app/get')
  proxy.searchParams.set('url', search.href)

  const response = await fetch(proxy, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
  })
  if (!response.ok) throw new Error('Falha ao consultar a Steam')
  const { contents } = await response.json()
  const { total, items } = JSON.parse(contents)
  if (total === 0) return []
  if (!Array.isArray(items)) throw new Error('Resposta inválida da Steam')

  return items.flatMap((item) => {
    if (
      !Number.isSafeInteger(item?.id) ||
      item.id <= 0 ||
      typeof item.name !== 'string'
    )
      return []
    return [
      {
        id: item.id,
        name: item.name,
        url: `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${item.id}/header.jpg`,
      },
    ]
  })
}
