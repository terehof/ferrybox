'use client' // Loaded by the embedded Studio route, which renders on the client.

import { visionTool } from '@sanity/vision'
import { defineConfig } from 'sanity'
import { presentationTool } from 'sanity/presentation'
import { structureTool } from 'sanity/structure'

import { env } from './src/lib/env'
import { resolve } from './src/sanity/presentation'
import { schemaTypes, SINGLETON_TYPES } from './src/sanity/schemaTypes'
import { structure } from './src/sanity/structure'

const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'Ferrybox',
  basePath: env.NEXT_PUBLIC_SANITY_STUDIO_URL,
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  plugins: [
    structureTool({ structure }),
    // The Studio and the site share an origin, so the preview URLs are plain paths.
    presentationTool({
      resolve,
      previewUrl: {
        initial: '/',
        previewMode: { enable: '/api/draft-mode/enable', disable: '/api/draft-mode/disable' },
      },
    }),
    ...(process.env.NODE_ENV === 'development'
      ? [visionTool({ defaultApiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION })]
      : []),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) => [
      // Singletons can't be created from "New document".
      ...templates.filter(({ schemaType }) => !SINGLETON_TYPES.has(schemaType)),
      {
        id: 'pricingFeature-by-group',
        title: 'Comparison feature in group',
        schemaType: 'pricingFeature',
        parameters: [{ name: 'group', type: 'string' }],
        value: (params: { group: string }) => ({ group: params.group }),
      },
    ],
  },
  document: {
    // …and can't be deleted or duplicated.
    actions: (actions, { schemaType }) =>
      SINGLETON_TYPES.has(schemaType)
        ? actions.filter(({ action }) => action && SINGLETON_ACTIONS.has(action))
        : actions,
    newDocumentOptions: (items) =>
      items.filter(({ templateId }) => templateId !== 'pricingFeature-by-group'),
  },
})
