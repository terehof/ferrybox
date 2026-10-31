import type { FilterDefault } from 'next-sanity'

// Option-list fields the components compare against or look up (`kind === 'image'`,
// CALLOUTS[tone], Map.groupBy(group)...). Stega would append invisible characters and break
// the match, so these stay plain. Free text keeps stega, which is what click-to-edit needs.
// The client's default filter already skips slugs, `_` keys, URLs, dates and common keys
// like `variant`, `theme`, `type`, `status`, `icon` and `language`.
export const STEGA_SKIP_FIELDS = new Set([
  'defaultBilling',
  'group',
  'kind',
  'listItem',
  'productMock',
  'setupType',
  'style',
  'tone',
  'types',
  'width',
])

export const stegaFilter: FilterDefault = (props) => {
  // The last named segment: `types` for `types[0]`, `style` for `body[3].style`.
  const field = props.sourcePath.findLast((segment) => typeof segment === 'string')
  if (typeof field === 'string' && STEGA_SKIP_FIELDS.has(field)) return false
  return props.filterDefault(props)
}
