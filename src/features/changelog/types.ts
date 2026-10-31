// The three change types an entry can carry, in display order, with their badge labels.

export const CHANGE_TYPES = {
  new: 'New',
  improved: 'Improved',
  fixed: 'Fixed',
} as const

export type ChangeType = keyof typeof CHANGE_TYPES

const isChangeType = (value: string): value is ChangeType => value in CHANGE_TYPES

/** Known types only, in New → Improved → Fixed order, whatever order the editor ticked them. */
export const sortTypes = (types: readonly string[]): ChangeType[] =>
  (Object.keys(CHANGE_TYPES) as ChangeType[]).filter(
    (type) => types.includes(type) && isChangeType(type),
  )

export const CHANGELOG_PATH = '/changelog'
export const RSS_PATH = '/changelog/rss.xml'
