'use client'

import { VisualEditing } from 'next-sanity/visual-editing/client-component'
import {
  perspectiveChangeAction,
  variantChangeAction,
} from 'next-sanity/visual-editing/server-actions'

import { PreviewBanner } from './PreviewBanner'

/** What `next-sanity/visual-editing`'s server wrapper renders, plus our banner. */
export default function DraftModeClient() {
  return (
    <>
      <VisualEditing
        onPerspectiveChange={(perspective) => void perspectiveChangeAction(perspective)}
        onVariantChange={(variant) => void variantChangeAction(variant)}
      />
      <PreviewBanner />
    </>
  )
}
