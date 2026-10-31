'use client'

import { lazy, Suspense } from 'react'

// The only draft-mode code in visitor bundles: the overlays and banner are a separate chunk
// fetched when this renders, which happens in draft mode only. React.lazy rather than
// next/dynamic, which would pull its own runtime into every page.
const DraftModeClient = lazy(() => import('./DraftModeClient'))

export function DraftModeLoader() {
  return (
    <Suspense>
      <DraftModeClient />
    </Suspense>
  )
}
