import { SERVER_BACKEND_API_URL, joinApiUrl } from '@/lib/api-config'

export const dynamic = 'force-dynamic'

function getBackendProbeUrl(): string | null {
  try {
    const url = new URL(SERVER_BACKEND_API_URL)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null
    }

    return joinApiUrl(url.toString(), '/public/service-types')
  } catch {
    return null
  }
}

export async function GET() {
  const probeUrl = getBackendProbeUrl()
  let isReady = false

  if (probeUrl) {
    try {
      const response = await fetch(probeUrl, {
        method: 'GET',
        cache: 'no-store',
        signal: AbortSignal.timeout(2500),
      })

      isReady = response.ok
    } catch {
      isReady = false
    }
  }

  return Response.json(
    {
      status: isReady ? 'ok' : 'error',
      service: 'frontend',
      timestamp: new Date().toISOString(),
    },
    {
      status: isReady ? 200 : 503,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  )
}
