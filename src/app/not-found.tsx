import { NotFoundMessage, notFoundMetadata } from '@/components/layout/NotFoundMessage'
import { SiteShell } from '@/components/layout/SiteShell'

export const metadata = notFoundMetadata

// The app-wide fallback (unmatched URLs outside the (site) catch-all, the prerendered
// /_not-found) sits above the (site) layout, so the shell is added here.
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundMessage />
    </SiteShell>
  )
}
