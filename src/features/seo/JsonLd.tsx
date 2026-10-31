import { stegaClean } from 'next-sanity'
import type { Thing, WithContext } from 'schema-dts'

/** Stega markers (draft mode) are stripped; `<` is escaped so a value can never close the script tag. */
export const serializeJsonLd = (data: WithContext<Thing> | WithContext<Thing>[]) =>
  JSON.stringify(stegaClean(data)).replace(/</g, '\\u003c')

/** Structured data for search engines, typed with schema-dts. */
export function JsonLd({ data }: { data: WithContext<Thing> | WithContext<Thing>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  )
}
