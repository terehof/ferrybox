'use client'

import { useIsPresentationTool } from 'next-sanity/hooks'
import { usePathname } from 'next/navigation'

/** "Preview mode – Exit" for an editor browsing drafts outside the Studio, which has its own UI. */
export function PreviewBanner() {
  const inPresentation = useIsPresentationTool()
  const pathname = usePathname()
  // null until the Presentation handshake settles; only show once it's clearly not there.
  if (inPresentation !== false) return null

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-fg py-2 pr-2 pl-4 text-small text-bg shadow-lg"
    >
      <span>Preview mode – showing drafts</span>
      {/* A plain link: <Link> would prefetch it and leave draft mode before the click. */}
      <a
        href={`/api/draft-mode/disable?redirect=${encodeURIComponent(pathname)}`}
        className="rounded-full bg-bg px-3 py-1 font-medium text-fg hover:bg-bg/90"
      >
        Exit
      </a>
    </div>
  )
}
