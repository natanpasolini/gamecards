/* global AbortSignal, Response, URL, fetch */
const upstream = 'https://www.steamgriddb.com/api/v2'
const route = /^\/(?:search\/autocomplete\/[^/]+|grids\/game\/[1-9]\d*)$/

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin')
    if (!origin || origin !== env.GAMECARDS_ORIGIN)
      return new Response(null, { status: 403 })

    const headers = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization',
      'Cache-Control': 'no-store',
      Vary: 'Origin',
    }
    const { pathname, searchParams } = new URL(request.url)
    if (!route.test(pathname) || pathname.length > 768)
      return new Response(null, { status: 404, headers })
    if (request.method === 'OPTIONS')
      return new Response(null, { status: 204, headers })
    if (request.method !== 'GET')
      return new Response(null, { status: 405, headers })

    const authorization = request.headers.get('Authorization')
    if (!authorization || !/^Bearer [!-~]{1,256}$/.test(authorization))
      return new Response(null, { status: 401, headers })

    const target = new URL(upstream + pathname)
    if (pathname.startsWith('/grids/')) {
      const dimensions = searchParams.get('dimensions')
      if (
        dimensions === '460x215,920x430' ||
        dimensions === '600x900,660x930,342x482'
      )
        target.searchParams.set('dimensions', dimensions)
      target.searchParams.set('nsfw', 'false')
      target.searchParams.set('humor', 'false')
    }

    try {
      const response = await fetch(target, {
        headers: { Authorization: authorization },
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
      })
      if (!response.ok)
        return new Response(null, { status: response.status, headers })
      return new Response(response.body, {
        headers: { ...headers, 'Content-Type': 'application/json' },
      })
    } catch {
      return new Response(null, { status: 502, headers })
    }
  },
}
