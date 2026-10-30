import Link from 'next/link'

import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import type { NavLink } from '@/config/site'

import { LoginLink } from './LoginLink'
import { Logo } from './Logo'
import { MobileNav } from './MobileNav'
import { NavLinks } from './NavLinks'
import { ThemeToggle } from './ThemeToggle'

interface HeaderProps {
  nav: NavLink[]
  cta: NavLink
}

export function Header({ nav, cta }: HeaderProps) {
  return (
    <header className="site-header sticky top-0 z-40 border-b">
      <Container className="flex h-16 items-center gap-6">
        <Link href="/" className="-m-1 shrink-0 rounded-control p-1">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden flex-1 justify-center lg:flex">
          <NavLinks
            links={nav}
            className="flex items-center gap-7"
            linkClassName="text-small font-medium"
          />
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <ThemeToggle className="hidden lg:inline-flex" />
          <div className="hidden lg:block">
            <LoginLink />
          </div>
          <ButtonLink href={cta.href} size="sm">
            {cta.label}
          </ButtonLink>
          <div className="lg:hidden">
            <MobileNav links={nav} cta={cta} />
          </div>
        </div>
      </Container>
    </header>
  )
}
