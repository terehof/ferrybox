'use client' // Dialog open state, focus trap and scroll lock.

import * as Dialog from '@radix-ui/react-dialog'
import { Menu, X } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

import { ButtonLink } from '@/components/ui/Button'
import { LOGIN_NOTE, type NavLink } from '@/config/site'

import { Logo } from './Logo'
import { NavLinks } from './NavLinks'
import { ThemeToggle } from './ThemeToggle'

interface MobileNavProps {
  links: NavLink[]
  cta: NavLink
}

export function MobileNav({ links, cta }: MobileNavProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [openedOn, setOpenedOn] = useState(pathname)

  // Close on any route change, including back/forward – not only on link clicks.
  if (pathname !== openedOn) {
    setOpenedOn(pathname)
    setOpen(false)
  }

  const close = () => {
    setOpen(false)
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="inline-flex size-10 items-center justify-center rounded-control text-fg hover:bg-fg/5">
        <Menu aria-hidden className="size-5" />
        <span className="sr-only">Menu</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="mobile-nav-overlay fixed inset-0 z-50 bg-ink-950/50" />
        <Dialog.Content
          aria-describedby={undefined}
          className="mobile-nav-sheet fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col overflow-y-auto bg-bg text-fg"
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4 sm:px-6">
            <Logo />
            <Dialog.Close className="inline-flex size-10 items-center justify-center rounded-control hover:bg-fg/5">
              <X aria-hidden className="size-5" />
              <span className="sr-only">Close menu</span>
            </Dialog.Close>
          </div>
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <nav aria-label="Main" className="flex-1 px-4 py-6 sm:px-6">
            <NavLinks
              links={links}
              onNavigate={close}
              className="flex flex-col"
              linkClassName="font-display block py-2.5 text-h3 font-semibold"
            />
          </nav>
          <div className="flex flex-col gap-4 border-t border-border px-4 py-6 sm:px-6">
            <ButtonLink href={cta.href} onClick={close}>
              {cta.label}
            </ButtonLink>
            <div className="flex items-center justify-between gap-4">
              <p className="text-small text-fg-muted">
                <span className="font-medium text-fg">Log in:</span> {LOGIN_NOTE}
              </p>
              <ThemeToggle />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
