import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

import { Container } from './Container'

const tones = {
  default: '',
  surface: 'bg-surface',
  // The .dark class swaps the semantic tokens for this subtree, so a dark band works in either theme.
  inverse: 'dark bg-bg text-fg',
} as const

type SectionProps = ComponentProps<'section'> & {
  tone?: keyof typeof tones
  /** Render children without the page container (full-bleed media, custom grids). */
  bleed?: boolean
  /** Fade the content in as it scrolls into view (globals.css `.reveal`). Off for the hero. */
  reveal?: boolean
}

export function Section({
  tone = 'default',
  bleed = false,
  reveal = true,
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section className={cn('py-(--section-y)', tones[tone], className)} {...props}>
      {bleed ? children : <Container className={cn(reveal && 'reveal')}>{children}</Container>}
    </section>
  )
}
