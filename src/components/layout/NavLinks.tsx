'use client' // Needs the current pathname to mark the active link.

import type { Route } from 'next'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import type { NavLink } from '@/config/site'
import { cn } from '@/lib/cn'

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

interface NavLinksProps {
  links: NavLink[]
  className?: string
  linkClassName?: string
  onNavigate?: () => void
}

export function NavLinks({ links, className, linkClassName, onNavigate }: NavLinksProps) {
  const pathname = usePathname()
  return (
    <ul className={className}>
      {links.map((link) => {
        const active = isActive(pathname, link.href)
        return (
          <li key={link.href}>
            <Link
              href={link.href as Route}
              aria-current={active ? 'page' : undefined}
              {...(onNavigate && { onClick: onNavigate })}
              className={cn(
                'text-fg-muted transition-colors duration-150 hover:text-fg aria-[current=page]:text-fg',
                linkClassName,
              )}
            >
              {link.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
