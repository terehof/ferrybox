// "Keep reading": the editor's picks, then posts sharing a category, then the newest.

/** Up to `max` posts from `groups` in order, skipping repeats. */
export function pickRelated<T extends { _id: string }>(
  groups: (readonly T[] | null)[],
  max = 3,
): T[] {
  const picked = new Map<string, T>()
  for (const post of groups.flatMap((group) => group ?? [])) {
    if (picked.size === max) break
    if (!picked.has(post._id)) picked.set(post._id, post)
  }
  return [...picked.values()]
}
