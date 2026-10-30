import type { NavLink } from '@/config/site'

import { resolveHref, type LinkValue } from './links'

interface NavItemValue {
  label: string
  link: LinkValue | null
}

/** Nav items from Sanity → { label, href }, dropping any whose target was deleted. */
export function toNavLinks(items: NavItemValue[] | null | undefined): NavLink[] {
  return (items ?? []).flatMap((item) => {
    const href = resolveHref(item.link)
    return href ? [{ label: item.label, href }] : []
  })
}
