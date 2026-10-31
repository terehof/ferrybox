'use client'

import { VisualEditing } from 'next-sanity/visual-editing/client-component'
import {
  perspectiveChangeAction,
  variantChangeAction,
} from 'next-sanity/visual-editing/server-actions'
import { useRouter } from 'next/navigation'

import { PreviewBanner } from './PreviewBanner'

/** What `next-sanity/visual-editing`'s server wrapper renders, plus live refresh and our banner. */
export default function DraftModeClient() {
  const router = useRouter()
  return (
    <>
      <VisualEditing
        onPerspectiveChange={(perspective) => void perspectiveChangeAction(perspective)}
        onVariantChange={(variant) => void variantChangeAction(variant)}
        // The default handler ignores edits ("mutation"); re-render the server components on
        // every change so the preview follows the Studio without a reload. The returned
        // promise tells Presentation when the refresh is likely done.
        refresh={() => {
          router.refresh()
          return new Promise((resolve) => setTimeout(resolve, 1000))
        }}
      />
      <PreviewBanner />
    </>
  )
}
