// Server side of Cloudflare Turnstile: checks a widget token with siteverify.
// https://developers.cloudflare.com/turnstile/get-started/server-side-validation/

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

interface VerifyOptions {
  token: string
  secret: string | undefined
  ip?: string | undefined
  fetcher?: typeof fetch
}

/** Fails closed: a missing secret, a network error or a timeout all count as "not verified". */
export async function verifyTurnstile({ token, secret, ip, fetcher = fetch }: VerifyOptions) {
  if (!secret) {
    console.error(
      JSON.stringify({ event: 'turnstile_failed', reason: 'TURNSTILE_SECRET_KEY is not set' }),
    )
    return false
  }
  try {
    const response = await fetcher(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret, response: token, ...(ip && { remoteip: ip }) }),
      signal: AbortSignal.timeout(5000),
    })
    const result = (await response.json()) as { success?: boolean; 'error-codes'?: string[] }
    if (!result.success) {
      console.error(JSON.stringify({ event: 'turnstile_failed', codes: result['error-codes'] }))
    }
    return result.success === true
  } catch (error) {
    console.error(JSON.stringify({ event: 'turnstile_failed', reason: String(error) }))
    return false
  }
}
