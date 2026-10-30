/*
 * Fills the Sanity dataset with the seed content from docs/seed-content.md.
 *
 *   pnpm seed            write everything (needs SANITY_API_WRITE_TOKEN, Editor)
 *   pnpm seed --dry-run  build the documents and report, without uploading or writing
 *
 * Idempotent: every document has a fixed _id and is written with createOrReplace,
 * and Sanity de-duplicates uploaded files by content hash.
 */
import './seed/load-env'

import { readFile } from 'node:fs/promises'
import { basename, join } from 'node:path'

import { createClient } from '@sanity/client'

import { env } from '../src/lib/env'

import { authorDocs, categoryDocs, postDocs } from './seed/content/blog'
import { changelogDocs } from './seed/content/changelog'
import { storyDocs, testimonialDocs } from './seed/content/customers'
import { integrationCategories, integrationDocs } from './seed/content/integrations'
import { pageDocs } from './seed/content/pages'
import { features, plans } from './seed/content/pricing'
import { listingSettings, redirectDocs, siteSettings } from './seed/content/settings'
import type { SeedDocument, UploadSource } from './seed/helpers'

const ROOT = join(import.meta.dirname, '..')

/** Written in order, one transaction per batch, so references point at existing documents. */
export const batches: [name: string, docs: SeedDocument[]][] = [
  ['pricing plans', plans],
  ['comparison features', features],
  ['integration categories', integrationCategories],
  ['integrations', integrationDocs],
  ['blog categories and authors', [...categoryDocs, ...authorDocs]],
  ['customer stories', storyDocs],
  ['testimonials', testimonialDocs],
  ['posts', postDocs],
  ['changelog', changelogDocs],
  ['pages', pageDocs],
  ['redirects', redirectDocs],
  ['settings', [siteSettings, listingSettings]],
]

type Json = unknown

/** Gives every object in an array a stable `_key` (index-based) unless it has one. */
function addKeys(value: Json): Json {
  if (Array.isArray(value)) {
    return value.map((item: Json, index) =>
      item && typeof item === 'object' && !Array.isArray(item)
        ? { _key: `k${index.toString(36)}`, ...(addKeys(item) as object) }
        : addKeys(item),
    )
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, addKeys(item)]))
  }
  return value
}

function collectUploads(value: Json, found = new Map<string, UploadSource>()) {
  if (Array.isArray(value)) value.forEach((item) => collectUploads(item, found))
  else if (value && typeof value === 'object') {
    const source = (value as { _upload?: UploadSource })._upload
    if (source) found.set(uploadId(source), source)
    Object.values(value).forEach((item) => collectUploads(item, found))
  }
  return found
}

const uploadId = (source: UploadSource) => source.file ?? `svg:${source.svg?.filename ?? ''}`

function replaceUploads(value: Json, assets: Map<string, string>): Json {
  if (Array.isArray(value)) return value.map((item: Json) => replaceUploads(item, assets))
  if (value && typeof value === 'object') {
    const { _upload, ...rest } = value as { _upload?: UploadSource }
    const replaced = Object.fromEntries(
      Object.entries(rest).map(([key, item]) => [key, replaceUploads(item, assets)]),
    )
    if (!_upload) return replaced
    const assetId = assets.get(uploadId(_upload))
    if (!assetId) throw new Error(`No asset for ${uploadId(_upload)}`)
    return { ...replaced, asset: { _type: 'reference', _ref: assetId } }
  }
  return value
}

async function main() {
  const dryRun = process.argv.includes('--dry-run')
  const token = process.env.SANITY_API_WRITE_TOKEN
  if (!dryRun && !token) {
    throw new Error('Set SANITY_API_WRITE_TOKEN (an Editor token) in .env.local to run the seed.')
  }

  const client = createClient({
    projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: env.NEXT_PUBLIC_SANITY_DATASET,
    apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION,
    useCdn: false,
    ...(token && { token }),
  })

  const all = batches.flatMap(([, docs]) => docs)
  const uploads = collectUploads(all)
  console.log(
    `${dryRun ? 'Dry run: ' : ''}${all.length.toString()} documents, ${uploads.size.toString()} files → ${env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${env.NEXT_PUBLIC_SANITY_DATASET}`,
  )
  if (dryRun) {
    for (const [name, docs] of batches) console.log(`  ${name}: ${docs.length.toString()}`)
    return
  }

  // Upload a few files at a time; Sanity returns the existing asset for a known hash.
  const assets = new Map<string, string>()
  const queue = [...uploads.entries()]
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        const [id, source] = next
        const body = source.svg
          ? Buffer.from(source.svg.content)
          : await readFile(join(ROOT, source.file ?? ''))
        const filename = source.svg?.filename ?? basename(source.file ?? '')
        const asset = await client.assets.upload('image', body, { filename })
        assets.set(id, asset._id)
      }
    }),
  )
  console.log(`  uploaded ${assets.size.toString()} files`)

  for (const [name, docs] of batches) {
    const transaction = client.transaction()
    for (const doc of docs) {
      transaction.createOrReplace(addKeys(replaceUploads(doc, assets)) as SeedDocument)
    }
    await transaction.commit({ visibility: 'async' })
    console.log(`  ${name}: ${docs.length.toString()}`)
  }

  // Drafts would hide the seeded version in the Studio – point them out rather than delete edits.
  const ids = all.map((doc) => `drafts.${doc._id}`)
  const drafts = await client.fetch<string[]>('*[_id in $ids]._id', { ids })
  if (drafts.length) {
    console.warn(`  ${drafts.length.toString()} seeded documents have unpublished drafts:`, drafts)
  }
  console.log('Done.')
}

if (import.meta.filename === process.argv[1]) {
  main().catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
}
