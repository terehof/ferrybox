'use client'
// Client: marks the TOC link of the section being read with aria-current. The TOC itself is
// server-rendered anchor links (src/features/blog/TableOfContents.tsx); this only moves the highlight.

import { useEffect } from 'react'

/** A heading counts as current once its top passes this line (below the sticky header). */
const READ_LINE = 120

export function TocHighlighter({ ids }: { ids: string[] }) {
  useEffect(() => {
    const headings = ids
      .map((id) => document.getElementById(id))
      .filter((heading): heading is HTMLElement => heading !== null)
    const links = document.querySelectorAll<HTMLAnchorElement>('[data-toc] a')

    function update() {
      const current = headings.findLast(
        (heading) => heading.getBoundingClientRect().top <= READ_LINE,
      )
      for (const link of links) {
        if (current && link.hash === `#${current.id}`) link.setAttribute('aria-current', 'true')
        else link.removeAttribute('aria-current')
      }
    }

    // One observer. The root starts at the read line, so a heading's top crossing it changes
    // the heading from fully to partly visible (threshold 1); its bottom crossing hits 0.
    const observer = new IntersectionObserver(update, {
      rootMargin: `-${READ_LINE.toString()}px 0px 0px 0px`,
      threshold: [0, 1],
    })
    for (const heading of headings) observer.observe(heading)
    update()
    return () => {
      observer.disconnect()
    }
  }, [ids])

  return null
}
