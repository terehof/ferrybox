import type { Metadata } from 'next'

import { ButtonLink } from '@/components/ui/Button'
import { getSettings } from '@/sanity/fetch'
import { toNavLinks } from '@/sanity/navigation'

import { StatusMessage } from './StatusMessage'

// Not-found pages export this, and so do the slug routes' generateMetadata for a missing
// document: the 404 can be served from a render whose metadata came from the page.
export const notFoundMetadata: Metadata = { title: 'Page not found – Ferrybox' }

/** 404 copy and links from siteSettings.notFound. */
export async function NotFoundMessage() {
  const { notFound } = await getSettings()
  const links = toNavLinks(notFound?.links)
  return (
    <StatusMessage
      eyebrow="404"
      heading={notFound?.heading ?? 'This page missed the boat.'}
      text={notFound?.text}
    >
      {links.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {links.map((link, index) => (
            <li key={link.href}>
              <ButtonLink href={link.href} variant={index === 0 ? 'primary' : 'secondary'}>
                {link.label}
              </ButtonLink>
            </li>
          ))}
        </ul>
      )}
    </StatusMessage>
  )
}
