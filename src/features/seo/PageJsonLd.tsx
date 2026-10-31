import { getPricing } from '@/sanity/fetch'
import type { BlockOf, PageBlock } from '@/sanity/types'

import { JsonLd } from './JsonLd'
import { faqPageJsonLd, softwareApplicationJsonLd } from './schema'

const isFaq = (block: PageBlock): block is BlockOf<'faq'> => block._type === 'faq'

/** Structured data a page-builder page earns from its blocks: pricing and FAQs. */
export async function PageJsonLd({
  blocks,
  description,
}: {
  blocks: PageBlock[]
  description?: string | null | undefined
}) {
  const faq = faqPageJsonLd(blocks.filter(isFaq))
  const pricing = blocks.some((block) => block._type === 'pricingTable')
    ? softwareApplicationJsonLd((await getPricing()).plans, description)
    : null
  return (
    <>
      {pricing && <JsonLd data={pricing} />}
      {faq && <JsonLd data={faq} />}
    </>
  )
}
