import { CaseIcon } from '@sanity/icons/Case'
import { CheckmarkCircleIcon } from '@sanity/icons/CheckmarkCircle'
import { CogIcon } from '@sanity/icons/Cog'
import { CommentIcon } from '@sanity/icons/Comment'
import { CreditCardIcon } from '@sanity/icons/CreditCard'
import { DocumentsIcon } from '@sanity/icons/Documents'
import { PlugIcon } from '@sanity/icons/Plug'
import { ThListIcon } from '@sanity/icons/ThList'
import type { StructureBuilder, StructureResolver } from 'sanity/structure'

import { FEATURE_GROUPS } from './schemaTypes/documents/pricingFeature'

const singleton = (S: StructureBuilder, type: string, title: string, icon: typeof CogIcon) =>
  S.listItem()
    .title(title)
    .id(type)
    .icon(icon)
    .child(S.document().schemaType(type).documentId(type).title(title))

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      singleton(S, 'siteSettings', 'Site settings', CogIcon),
      singleton(S, 'listingSettings', 'Listing pages copy', ThListIcon),
      S.divider(),
      S.documentTypeListItem('page').title('Pages'),
      S.listItem()
        .title('Blog')
        .icon(DocumentsIcon)
        .child(
          S.list()
            .title('Blog')
            .items([
              S.documentTypeListItem('post').title('Posts'),
              S.documentTypeListItem('author').title('Authors'),
              S.documentTypeListItem('category').title('Categories'),
            ]),
        ),
      S.documentTypeListItem('customerStory').title('Customer stories').icon(CaseIcon),
      S.listItem()
        .title('Integrations')
        .icon(PlugIcon)
        .child(
          S.list()
            .title('Integrations')
            .items([
              S.documentTypeListItem('integration').title('All integrations'),
              S.listItem()
                .title('By category')
                .child(
                  S.documentTypeList('integrationCategory')
                    .title('By category')
                    .child((categoryId) =>
                      S.documentList()
                        .title('Integrations')
                        .schemaType('integration')
                        .filter('_type == "integration" && category._ref == $categoryId')
                        .params({ categoryId })
                        .defaultOrdering([{ field: 'name', direction: 'asc' }]),
                    ),
                ),
              S.documentTypeListItem('integrationCategory').title('Categories'),
            ]),
        ),
      S.documentTypeListItem('changelogEntry').title('Changelog'),
      S.listItem()
        .title('Pricing')
        .icon(CreditCardIcon)
        .child(
          S.list()
            .title('Pricing')
            .items([
              S.listItem()
                .title('Plans')
                .schemaType('pricingPlan')
                .child(
                  S.documentTypeList('pricingPlan')
                    .title('Plans')
                    .defaultOrdering([{ field: 'order', direction: 'asc' }]),
                ),
              S.listItem()
                .title('Comparison features')
                .icon(CheckmarkCircleIcon)
                .child(
                  S.list()
                    .title('Comparison features')
                    .items(
                      FEATURE_GROUPS.map((group) =>
                        S.listItem()
                          .title(group)
                          .id(group.replace(/\W+/g, '-').toLowerCase())
                          .child(
                            S.documentList()
                              .title(group)
                              .schemaType('pricingFeature')
                              .filter('_type == "pricingFeature" && group == $group')
                              .params({ group })
                              .initialValueTemplates([
                                S.initialValueTemplateItem('pricingFeature-by-group', { group }),
                              ])
                              .defaultOrdering([{ field: 'order', direction: 'asc' }]),
                          ),
                      ),
                    ),
                ),
            ]),
        ),
      S.documentTypeListItem('testimonial').title('Testimonials').icon(CommentIcon),
      S.documentTypeListItem('redirect').title('Redirects'),
    ])
