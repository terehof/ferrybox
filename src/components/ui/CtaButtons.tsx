import { cn } from '@/lib/cn'
import { resolveHref, type LinkValue } from '@/sanity/links'

import { ButtonLink } from './Button'

export interface CtaValue {
  _key?: string | null
  label: string
  style?: 'primary' | 'secondary' | 'ghost' | null
  link: LinkValue | null
}

export function CtaButtons({
  ctas,
  className,
}: {
  ctas: CtaValue[] | null | undefined
  className?: string
}) {
  const buttons = (ctas ?? []).flatMap((cta) => {
    const href = resolveHref(cta.link)
    return href ? [{ ...cta, href }] : []
  })
  if (!buttons.length) return null
  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      {buttons.map((cta) => (
        <ButtonLink key={cta._key ?? cta.label} href={cta.href} variant={cta.style ?? 'primary'}>
          {cta.label}
        </ButtonLink>
      ))}
    </div>
  )
}
