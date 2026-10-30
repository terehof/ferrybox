import type { Route } from 'next'
import Link from 'next/link'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

import { buttonVariants, type ButtonStyleProps } from './button-variants'

export function Button({
  variant,
  size,
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & ButtonStyleProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
}

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, 'href'> &
  ButtonStyleProps & {
    /** Internal paths come from the CMS as plain strings, so they aren't checked by typedRoutes. */
    href: string
  }

export function ButtonLink({ variant, size, className, href, ...props }: ButtonLinkProps) {
  return (
    <Link
      href={href as Route}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
