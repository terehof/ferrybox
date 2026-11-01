// AC3 of draft mode: visitor HTML must never carry stega (the invisible edit info that
// powers click-to-edit). Fetches one URL per template and fails on any stega run.
//
//   pnpm check:stega                              # http://localhost:3000
//   pnpm check:stega https://ferrybox.demo.sergeyterehov.com

/** The characters @vercel/stega encodes with; a real payload is a run of at least four. */
export const STEGA_RUN = /[​‌‍⁠⁡⁢⁣⁤﻿\u{1D173}-\u{1D17A}]{4,}/gu

/** Each stega run with a little visible text before it, to point at the leak. */
export function findStega(html: string): string[] {
  return [...html.matchAll(STEGA_RUN)].map((match) =>
    html.slice(Math.max(0, match.index - 40), match.index).replace(/\s+/g, ' '),
  )
}

/** One page per template, including the listing pages that read listingSettings. */
export const TEMPLATE_PATHS = [
  '/',
  '/pricing',
  '/legal/privacy',
  '/integrations',
  '/integrations/asana',
  '/customers',
  '/customers/brightwater-studio',
  '/blog',
  '/blog/page/2',
  '/blog/category/product',
  '/blog/agency-pricing',
  '/changelog',
  '/changelog/approval-certificates',
]

async function main() {
  const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/+$/, '')
  let failed = false
  for (const path of TEMPLATE_PATHS) {
    const response = await fetch(base + path)
    const leaks = findStega(await response.text())
    const ok = response.status === 200 && leaks.length === 0
    failed ||= !ok
    console.info(`${ok ? 'ok  ' : 'FAIL'} ${String(response.status)} ${path}`)
    for (const leak of leaks.slice(0, 3)) console.info(`       stega after "…${leak}"`)
  }
  if (failed) process.exitCode = 1
}

if (import.meta.filename === process.argv[1]) {
  main().catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
}
