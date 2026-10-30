import { describe, expect, it } from 'vitest'

import { imageDimensions } from './image'

describe('imageDimensions', () => {
  it('reads size and format from the asset ref', () => {
    expect(imageDimensions('image-7b2f0c1e-1600x900-jpg')).toEqual({
      width: 1600,
      height: 900,
      svg: false,
    })
    expect(imageDimensions('image-ab12-24x24-svg').svg).toBe(true)
  })

  it('rejects other refs', () => {
    expect(() => imageDimensions('file-ab12-pdf')).toThrow()
  })
})
