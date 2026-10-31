import { defineEnableDraftMode } from 'next-sanity/draft-mode'

import { serverEnv } from '@/lib/env.server'
import { client } from '@/sanity/client'

// Called by the Presentation tool with `sanity-preview-secret` and `sanity-preview-pathname`.
// The secret is checked against Sanity with the read token, then the draft cookie is set
// and the editor is redirected to the pathname.
const enable = serverEnv.SANITY_API_READ_TOKEN
  ? defineEnableDraftMode({
      client: client.withConfig({ token: serverEnv.SANITY_API_READ_TOKEN, useCdn: false }),
    })
  : null

export function GET(request: Request) {
  if (!enable) return new Response('Draft mode needs SANITY_API_READ_TOKEN', { status: 501 })
  return enable.GET(request)
}
