import { NotFoundMessage, notFoundMetadata } from '@/components/layout/NotFoundMessage'

export const metadata = notFoundMetadata

// notFound() from a (site) route: rendered inside the site layout.
export default function NotFound() {
  return <NotFoundMessage />
}
