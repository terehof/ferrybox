const monthFormat = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export interface MonthGroup<T> {
  /** `YYYY-MM`, usable as an anchor id. */
  key: string
  label: string
  entries: T[]
}

/** Groups entries (already sorted newest first) under month headings, keeping their order. */
export function groupByMonth<T extends { date: string }>(entries: readonly T[]): MonthGroup<T>[] {
  const groups: MonthGroup<T>[] = []
  for (const entry of entries) {
    const key = entry.date.slice(0, 7)
    const last = groups.at(-1)
    if (last?.key === key) last.entries.push(entry)
    else groups.push({ key, label: monthFormat.format(new Date(`${key}-01`)), entries: [entry] })
  }
  return groups
}
