import { cacheLife } from 'next/cache'
import { draftMode } from 'next/headers'

import { DraftModeLoader } from './DraftModeLoader'

/**
 * Click-to-edit overlays and the preview banner, for editors in draft mode only.
 *
 * Cached so it can read `draftMode()` without making the shell dynamic: it prerenders to
 * nothing for visitors, and Next re-runs it uncached when the draft cookie is present.
 */
export async function DraftModeTools() {
  'use cache'
  cacheLife('max')
  const { isEnabled } = await draftMode()
  return isEnabled ? <DraftModeLoader /> : null
}
