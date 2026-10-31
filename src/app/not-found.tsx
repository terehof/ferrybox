import type { Metadata } from 'next'

import { NOT_FOUND_TITLE, NotFoundMessage } from '@/components/layout/NotFoundMessage'
import { SiteShell } from '@/components/layout/SiteShell'

export const metadata: Metadata = { title: NOT_FOUND_TITLE }

// URLs no route matches (e.g. /blog/a/b) skip the (site) layout, so the shell is added here.
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundMessage />
    </SiteShell>
  )
}
