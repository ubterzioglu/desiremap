import { describe, expect, test } from 'bun:test'

describe('health and readiness routes', () => {
  test('health route always returns 200 with no-store cache headers', async () => {
    const routeModule = await import('./health/route')

    const response = await routeModule.GET()
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store, max-age=0')
    expect(body).toMatchObject({
      status: 'ok',
      service: 'frontend',
    })
  })

  test('ready route returns 200 when backend probe succeeds', async () => {
    const routeModule = await import('./ready/route')
    const originalFetch = globalThis.fetch

    globalThis.fetch = ((async () => new Response(JSON.stringify({ items: [] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })) as unknown) as typeof fetch

    try {
      const response = await routeModule.GET()
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(response.headers.get('cache-control')).toBe('no-store, max-age=0')
      expect(body).toMatchObject({
        status: 'ok',
        service: 'frontend',
      })
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  test('ready route returns 503 when backend probe fails', async () => {
    const routeModule = await import('./ready/route')
    const originalFetch = globalThis.fetch

    globalThis.fetch = ((async () => {
      throw new Error('network down')
    }) as unknown) as typeof fetch

    try {
      const response = await routeModule.GET()
      const body = await response.json()

      expect(response.status).toBe(503)
      expect(response.headers.get('cache-control')).toBe('no-store, max-age=0')
      expect(body).toMatchObject({
        status: 'error',
        service: 'frontend',
      })
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})
