import { ButtonLink } from '@/components/ui/Button'
import { getSettings } from '@/sanity/fetch'
import { toNavLinks } from '@/sanity/navigation'

import { StatusMessage } from './StatusMessage'

export const NOT_FOUND_TITLE = 'Page not found – Ferrybox'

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
