import type { Route } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { isExternal, resolveHref, type LinkValue } from '@/sanity/links'

interface CmsLinkProps {
  link: LinkValue | null | undefined
  className?: string
  children: ReactNode
}

/** A CMS link: next/link for site routes, a plain anchor for external URLs. Renders text if the link is broken. */
export function CmsLink({ link, className, children }: CmsLinkProps) {
  const href = resolveHref(link)
  if (!href) return <span className={className}>{children}</span>
  if (isExternal(href)) {
    return (
      <a
        href={href}
        className={className}
        {...(link?.openInNewTab && { target: '_blank', rel: 'noopener noreferrer' })}
      >
        {children}
      </a>
    )
  }
  return (
    <Link href={href as Route} className={className}>
      {children}
    </Link>
  )
}
