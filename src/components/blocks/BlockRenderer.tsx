import type { ComponentType } from 'react'

import type { BlockOf, PageBlock } from '@/sanity/types'

import { CtaBanner } from './CtaBanner'
import { Faq } from './Faq'
import { FeatureGrid } from './FeatureGrid'
import { FeatureSplit } from './FeatureSplit'
import { Hero } from './Hero'
import { LogoCloud } from './LogoCloud'
import { RichTextBlock } from './RichTextBlock'
import { Stats } from './Stats'
import { StepList } from './StepList'
import { Testimonial } from './Testimonial'

type Renderers = { [T in PageBlock['_type']]?: ComponentType<{ block: BlockOf<T> }> }

// Blocks not listed yet (integrations, customer stories, pricing) arrive with their features.
const BLOCKS: Renderers = {
  hero: Hero,
  logoCloud: LogoCloud,
  featureSplit: FeatureSplit,
  featureGrid: FeatureGrid,
  stats: Stats,
  testimonialBlock: Testimonial,
  ctaBanner: CtaBanner,
  richText: RichTextBlock,
  faq: Faq,
  stepList: StepList,
}

export function BlockRenderer({ blocks }: { blocks: PageBlock[] | null | undefined }) {
  return (blocks ?? []).map((block) => {
    const Block = BLOCKS[block._type] as ComponentType<{ block: PageBlock }> | undefined
    if (!Block) {
      if (process.env.NODE_ENV === 'development')
        console.warn(`No renderer for block "${block._type}"`)
      return null
    }
    return <Block key={block._key} block={block} />
  })
}
