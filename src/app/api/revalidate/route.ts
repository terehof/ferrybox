import { revalidateTag } from 'next/cache'
import type { NextRequest } from 'next/server'
import { parseBody } from 'next-sanity/webhook'

import { serverEnv } from '@/lib/env.server'
import { tagsForDocument, webhookDocumentSchema } from '@/sanity/revalidation'

// The Sanity webhook (setup in docs/06-forms-and-integrations.md) posts
// `{ _type, _id, slug, oldSlug }` on every publish, unpublish and delete.
//
// `revalidateTag(tag, 'max')`, not `updateTag`: `updateTag` only works in Server Actions
// (read-your-own-writes for the user who made the change). A webhook has no such user, and
// 'max' keeps serving the cached page while the fresh one renders in the background.

const SIGNATURE_HEADER = 'sanity-webhook-signature'

function log(entry: Record<string, unknown>) {
  console.info(JSON.stringify(entry))
}

export async function POST(request: NextRequest) {
  if (!request.headers.get(SIGNATURE_HEADER)) {
    return Response.json({ message: 'Missing signature' }, { status: 401 })
  }
  const secret = serverEnv.SANITY_REVALIDATE_SECRET
  if (!secret) {
    console.error('SANITY_REVALIDATE_SECRET is not set')
    return Response.json({ message: 'Revalidation is not configured' }, { status: 500 })
  }

  let parsed: Awaited<ReturnType<typeof parseBody>>
  try {
    // Checks the signature first, then waits ~3 s so the Sanity CDN serves the new content
    // before the next visit re-renders the page.
    parsed = await parseBody(request, secret)
  } catch {
    return Response.json({ message: 'Body is not JSON' }, { status: 400 })
  }
  if (!parsed.isValidSignature) {
    return Response.json({ message: 'Invalid signature' }, { status: 401 })
  }

  const document = webhookDocumentSchema.safeParse(parsed.body)
  if (!document.success) {
    return Response.json({ message: 'Body needs _type and _id' }, { status: 400 })
  }
  const { _type: type, _id: id } = document.data
  const plan = tagsForDocument(document.data)

  if (plan.action === 'ignore') {
    log({ event: 'revalidate', type, id, ignored: plan.reason })
    return Response.json({ revalidated: [], message: plan.reason })
  }

  if (plan.action === 'redeploy') {
    const hook = serverEnv.VERCEL_DEPLOY_HOOK_URL
    if (!hook) {
      console.error('VERCEL_DEPLOY_HOOK_URL is not set')
      return Response.json({ message: 'Deploy hook is not configured' }, { status: 500 })
    }
    const response = await fetch(hook, { method: 'POST' })
    log({ event: 'redeploy', type, id, status: response.status })
    if (!response.ok) {
      return Response.json({ message: 'Deploy hook failed' }, { status: 502 })
    }
    return Response.json({ redeployed: true })
  }

  for (const tag of plan.tags) revalidateTag(tag, 'max')
  log({ event: 'revalidate', type, id, tags: plan.tags })
  return Response.json({ revalidated: plan.tags })
}
