'use client' // Error boundaries must be Client Components.

import { ErrorMessage, type ErrorBoundaryProps } from '@/components/layout/ErrorMessage'

// Errors in a (site) page: rendered inside the site layout, so header and footer stay.
export default function SiteError(props: ErrorBoundaryProps) {
  return <ErrorMessage {...props} />
}
