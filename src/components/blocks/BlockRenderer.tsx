import type { ComponentType } from 'react'

import type { BlockOf, PageBlock } from '@/sanity/types'

import { ComparisonTable } from './ComparisonTable'
import { CtaBanner } from './CtaBanner'
import { CustomerStoriesGrid } from './CustomerStoriesGrid'
import { Faq } from './Faq'
import { FeatureGrid } from './FeatureGrid'
import { FeatureSplit } from './FeatureSplit'
import { Hero } from './Hero'
import { IntegrationsShowcase } from './IntegrationsShowcase'
import { LogoCloud } from './LogoCloud'
import { PricingCalculator } from './PricingCalculator'
import { PricingTable } from './PricingTable'
import { RichTextBlock } from './RichTextBlock'
import { Stats } from './Stats'
import { StepList } from './StepList'
import { Testimonial } from './Testimonial'

type Renderers = { [T in PageBlock['_type']]?: ComponentType<{ block: BlockOf<T> }> }

const BLOCKS: Renderers = {
  hero: Hero,
  logoCloud: LogoCloud,
  featureSplit: FeatureSplit,
  featureGrid: FeatureGrid,
  stats: Stats,
  testimonialBlock: Testimonial,
  integrationsShowcase: IntegrationsShowcase,
  customerStoriesGrid: CustomerStoriesGrid,
  ctaBanner: CtaBanner,
  richText: RichTextBlock,
  faq: Faq,
  stepList: StepList,
  pricingTable: PricingTable,
  pricingCalculator: PricingCalculator,
  comparisonTable: ComparisonTable,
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
