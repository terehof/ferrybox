import type { ComponentProps } from 'react'

import { Section } from '@/components/ui/Section'

const TONES = { default: 'default', muted: 'surface', dark: 'inverse' } as const

type BlockSectionProps = Omit<ComponentProps<typeof Section>, 'tone' | 'id'> & {
  block: { anchorId?: string | null; theme?: string | null }
}

/** Applies a block's shared settings: the theme band and the anchor id. */
export function BlockSection({ block, ...props }: BlockSectionProps) {
  const tone = TONES[(block.theme ?? 'default') as keyof typeof TONES]
  return <Section tone={tone} {...(block.anchorId && { id: block.anchorId })} {...props} />
}
