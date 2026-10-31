import { describe, expect, it } from 'vitest'

import { extraPages, pageCount, pageHref, pageSlice, parsePage } from './pagination'
import { pickRelated } from './related'

describe('pagination', () => {
  it('counts pages of 9, with at least one', () => {
    expect(pageCount(0)).toBe(1)
    expect(pageCount(9)).toBe(1)
    expect(pageCount(10)).toBe(2)
  })

  it('builds hrefs with page 1 at the base path', () => {
    expect(pageHref('/blog', 1)).toBe('/blog')
    expect(pageHref('/blog/category/product', 3)).toBe('/blog/category/product/page/3')
  })

  it('accepts only canonical, in-range page segments from 2 up', () => {
    expect(parsePage('2', 18)).toBe(2)
    expect(parsePage('3', 18)).toBeNull()
    expect(parsePage('1', 18)).toBeNull()
    expect(parsePage('02', 18)).toBeNull()
    expect(parsePage('abc', 18)).toBeNull()
    expect(parsePage('0', 18)).toBeNull()
  })

  it('slices a page and lists the extra pages', () => {
    const items = Array.from({ length: 20 }, (_, index) => index)
    expect(pageSlice(items, 3)).toEqual([18, 19])
    expect(extraPages(20)).toEqual(['2', '3'])
    expect(extraPages(5)).toEqual([])
  })
})

describe('pickRelated', () => {
  const post = (id: string) => ({ _id: id })

  it('takes picks first, then fills from later groups without repeats', () => {
    expect(
      pickRelated([[post('a')], null, [post('a'), post('b')], [post('c'), post('d')]]).map(
        (p) => p._id,
      ),
    ).toEqual(['a', 'b', 'c'])
  })
})
