'use client'

import { useEffect } from 'react'

import { Button, ButtonLink } from '@/components/ui/Button'

import { StatusMessage } from './StatusMessage'

export interface ErrorBoundaryProps {
  error: unknown
  retry: () => void
}

/** Shared body of error.tsx and global-error.tsx. Never shows the error itself to visitors. */
export function ErrorMessage({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    // Server errors reach the client without their message; the digest matches the server log.
    const digest = error instanceof Error && 'digest' in error ? error.digest : undefined
    console.error('Render error', digest ? { digest } : error)
  }, [error])

  return (
    <StatusMessage
      eyebrow="Error"
      heading="Something went wrong on our side."
      text="It's not you. Try loading the page again – if it still doesn't work, head back home."
    >
      <div className="flex flex-wrap gap-3">
        <Button onClick={retry}>Try again</Button>
        <ButtonLink href="/" variant="secondary">
          Home
        </ButtonLink>
      </div>
    </StatusMessage>
  )
}
