import type { Metadata } from 'next'

import { NOT_FOUND_TITLE, NotFoundMessage } from '@/components/layout/NotFoundMessage'

export const metadata: Metadata = { title: NOT_FOUND_TITLE }

// notFound() from a (site) route: rendered inside the site layout.
export default function NotFound() {
  return <NotFoundMessage />
}
