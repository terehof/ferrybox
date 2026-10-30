import type { ComponentType } from 'react'
import { defineField, defineType, type FieldDefinition, type PreviewConfig } from 'sanity'

const settingsFields = [
  defineField({
    name: 'anchorId',
    title: 'Anchor ID',
    type: 'string',
    fieldset: 'settings',
    description: 'For links to this section, e.g. "faq" → /pricing#faq',
    validation: (rule) => rule.regex(/^[a-z0-9-]+$/, { name: 'lowercase, digits and dashes' }),
  }),
  defineField({
    name: 'theme',
    type: 'string',
    fieldset: 'settings',
    initialValue: 'default',
    options: { list: ['default', 'muted', 'dark'], layout: 'radio', direction: 'horizontal' },
  }),
]

interface BlockOptions {
  name: string
  title: string
  icon: ComponentType
  fields: FieldDefinition[]
  preview?: PreviewConfig
}

/** Page-builder block: an object with the shared anchor and theme settings. */
export function defineBlock({ name, title, icon, fields, preview }: BlockOptions) {
  return defineType({
    name,
    title,
    type: 'object',
    icon,
    fieldsets: [
      {
        name: 'settings',
        title: 'Block settings',
        options: { collapsible: true, collapsed: true },
      },
    ],
    fields: [...fields, ...settingsFields],
    preview: preview ?? {
      select: { heading: 'heading' },
      prepare: ({ heading }) => ({
        title: (heading as string | undefined) ?? title,
        subtitle: title,
      }),
    },
  })
}
