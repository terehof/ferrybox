import { draftMode } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'

/** Leaves draft mode and goes back to `?redirect` (a path on this site) or the home page. */
export async function GET(request: NextRequest) {
  ;(await draftMode()).disable()
  const target = new URL(request.nextUrl.searchParams.get('redirect') ?? '/', request.url)
  const safe = target.origin === request.nextUrl.origin ? target : new URL('/', request.url)
  return NextResponse.redirect(safe)
}
