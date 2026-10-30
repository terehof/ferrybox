import type {
  PAGE_QUERY_RESULT,
  PRICING_QUERY_RESULT,
  SETTINGS_QUERY_RESULT,
} from '../../sanity.types'

export type Settings = NonNullable<SETTINGS_QUERY_RESULT>
export type Page = NonNullable<PAGE_QUERY_RESULT>
export type PageBlock = NonNullable<Page['pageBuilder']>[number]
export type BlockOf<T extends PageBlock['_type']> = Extract<PageBlock, { _type: T }>
export type PricingPlan = PRICING_QUERY_RESULT['plans'][number]
export type PricingFeature = PRICING_QUERY_RESULT['features'][number]
