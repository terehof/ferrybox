import type {
  BLOG_INDEX_QUERY_RESULT,
  CHANGELOG_ENTRY_QUERY_RESULT,
  CHANGELOG_QUERY_RESULT,
  CUSTOMER_STORIES_QUERY_RESULT,
  CUSTOMER_STORY_QUERY_RESULT,
  INTEGRATION_QUERY_RESULT,
  INTEGRATIONS_QUERY_RESULT,
  PAGE_QUERY_RESULT,
  POST_QUERY_RESULT,
  PRICING_QUERY_RESULT,
  SETTINGS_QUERY_RESULT,
} from '../../sanity.types'

export type Settings = NonNullable<SETTINGS_QUERY_RESULT>
export type Page = NonNullable<PAGE_QUERY_RESULT>
export type PageBlock = NonNullable<Page['pageBuilder']>[number]
export type BlockOf<T extends PageBlock['_type']> = Extract<PageBlock, { _type: T }>
export type PricingPlan = PRICING_QUERY_RESULT['plans'][number]
export type PricingFeature = PRICING_QUERY_RESULT['features'][number]
export type IntegrationCard = INTEGRATIONS_QUERY_RESULT['integrations'][number]
export type IntegrationCategory = INTEGRATIONS_QUERY_RESULT['categories'][number]
export type Integration = NonNullable<INTEGRATION_QUERY_RESULT>
export type StoryCard = CUSTOMER_STORIES_QUERY_RESULT['stories'][number]
export type CustomerStory = NonNullable<CUSTOMER_STORY_QUERY_RESULT>
export type PostCard = BLOG_INDEX_QUERY_RESULT['posts'][number]
export type BlogCategory = BLOG_INDEX_QUERY_RESULT['categories'][number]
export type Post = NonNullable<POST_QUERY_RESULT>
export type ChangelogEntry = CHANGELOG_QUERY_RESULT['entries'][number]
export type ChangelogPermalink = NonNullable<CHANGELOG_ENTRY_QUERY_RESULT>
