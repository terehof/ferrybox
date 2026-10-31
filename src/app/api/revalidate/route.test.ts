import { createHmac } from 'node:crypto'

import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const SECRET = 'test-secret'
const DEPLOY_HOOK = 'https://api.vercel.com/v1/integrations/deploy/test'

vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ revalidateTag: vi.fn() }))
vi.stubEnv('SANITY_REVALIDATE_SECRET', SECRET)
vi.stubEnv('VERCEL_DEPLOY_HOOK_URL', DEPLOY_HOOK)

const { revalidateTag } = await import('next/cache')
const { POST } = await import('./route')

/** Signs like Sanity: `t=<ms>,v1=<base64url HMAC-SHA256 of "<ms>.<body>">`. */
function sign(body: string, secret = SECRET) {
  const timestamp = Date.now()
  const hash = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('base64url')
  return `t=${timestamp},v1=${hash}`
}

function webhook(body: string, signature: string | null = sign(body)) {
  const headers = new Headers({ 'content-type': 'application/json' })
  if (signature) headers.set('sanity-webhook-signature', signature)
  return new NextRequest('http://localhost/api/revalidate', { method: 'POST', body, headers })
}

/** parseBody waits 3 s for the Sanity CDN after a valid signature; skip it on fake time. */
async function post(request: NextRequest) {
  const state = { settled: false }
  const pending = POST(request).finally(() => (state.settled = true))
  while (!state.settled) {
    await new Promise((resolve) => setImmediate(resolve))
    vi.advanceTimersByTime(1000)
  }
  return pending
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout'] })
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.mocked(revalidateTag).mockClear()
})

describe('POST /api/revalidate', () => {
  it('rejects an unsigned request with 401', async () => {
    const response = await post(webhook('{"_type":"page","_id":"x"}', null))
    expect(response.status).toBe(401)
    expect(revalidateTag).not.toHaveBeenCalled()
  })

  it('rejects a bad signature with 401', async () => {
    const body = JSON.stringify({ _type: 'page', _id: 'page-pricing', slug: 'pricing' })
    const response = await post(webhook(body, sign(body, 'wrong-secret')))
    expect(response.status).toBe(401)
    expect(revalidateTag).not.toHaveBeenCalled()
  })

  it('rejects a malformed body with 400', async () => {
    expect((await post(webhook('{not json'))).status).toBe(400)
    expect((await post(webhook(JSON.stringify({ slug: 'pricing' })))).status).toBe(400)
    expect(revalidateTag).not.toHaveBeenCalled()
  })

  it('revalidates the mapped tags and logs them', async () => {
    const body = JSON.stringify({ _type: 'page', _id: 'page-pricing', slug: 'pricing' })
    const response = await post(webhook(body))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ revalidated: ['page:pricing', 'sitemap'] })
    expect(revalidateTag).toHaveBeenCalledWith('page:pricing', 'max')
    expect(revalidateTag).toHaveBeenCalledWith('sitemap', 'max')
    expect(console.info).toHaveBeenCalledWith(
      JSON.stringify({
        event: 'revalidate',
        type: 'page',
        id: 'page-pricing',
        tags: ['page:pricing', 'sitemap'],
      }),
    )
  })

  it('calls the deploy hook for a redirect instead of revalidating', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)
    const response = await post(webhook(JSON.stringify({ _type: 'redirect', _id: 'r1' })))
    vi.unstubAllGlobals()

    expect(response.status).toBe(200)
    expect(fetchMock).toHaveBeenCalledWith(DEPLOY_HOOK, { method: 'POST' })
    expect(revalidateTag).not.toHaveBeenCalled()
  })
})
