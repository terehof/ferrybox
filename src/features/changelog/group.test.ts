import { describe, expect, it } from 'vitest'

import { groupByMonth } from './group'

describe('groupByMonth', () => {
  it('groups consecutive entries by month and labels them', () => {
    const groups = groupByMonth([
      { date: '2026-10-22', id: 'a' },
      { date: '2026-10-08', id: 'b' },
      { date: '2026-09-24', id: 'c' },
    ])
    expect(groups.map((group) => [group.key, group.label, group.entries.map((e) => e.id)])).toEqual(
      [
        ['2026-10', 'October 2026', ['a', 'b']],
        ['2026-09', 'September 2026', ['c']],
      ],
    )
  })

  it('returns no groups for no entries', () => {
    expect(groupByMonth([])).toEqual([])
  })
})
