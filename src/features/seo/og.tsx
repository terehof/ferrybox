import 'server-only'

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { cacheLife } from 'next/cache'
import { ImageResponse } from 'next/og'
import type { ReactElement, ReactNode } from 'react'

import { pngUrlFor, urlFor, type ImageValue } from '@/sanity/image'

import { OG_SIZE } from './metadata'

// Shared frame for the opengraph-image routes (docs/07-seo.md § Open Graph images): ink
// background with the wave lines, the logo top left, the template's content below.

export const size = OG_SIZE
export const contentType = 'image/png'

const INK = '#0e1b2c'
const PAPER = '#f7f5f0'
const MUTED = '#a9b4c2'
export const SIGNAL = '#ff5a1f'
export const SEAGLASS = '#2bb3a3'

const asset = (file: string) => readFile(join(process.cwd(), 'src/assets/og', file))
const brand = (file: string) => readFile(join(process.cwd(), 'brand/logo', file), 'utf8')

// Read once per server instance, not per image.
const [display, sans, background, logo, mark] = await Promise.all([
  asset('BricolageGrotesque-Bold.ttf'),
  asset('Geist-Medium.ttf'),
  asset('background.jpg'),
  brand('logo-dark.svg'),
  brand('mark.svg'),
])

const svgSrc = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
const BACKGROUND = `data:image/jpeg;base64,${background.toString('base64')}`
export const LOGO = svgSrc(logo)
export const MARK = svgSrc(mark)

/** A Sanity image as a PNG of the given width (Satori can't read WebP/AVIF). */
export const pngUrl = (image: ImageValue | null | undefined, width: number) =>
  image?.asset
    ? pngUrlFor({ ...image, asset: image.asset })
        .width(width)
        .url()
    : undefined

/** Asset URLs are content-hashed, so a fetched file never changes. */
async function fetchSvg(src: string) {
  'use cache'
  cacheLife('max')
  const response = await fetch(src)
  if (!response.ok) throw new Error(`Logo ${src} returned ${String(response.status)}`)
  return response.text()
}

/** A single-colour SVG logo from Sanity, recoloured for the dark card. */
export async function svgLogo(image: ImageValue | null | undefined, color: string) {
  if (!image?.asset) return undefined
  const svg = await fetchSvg(urlFor({ ...image, asset: image.asset }).url())
  return svgSrc(
    svg
      .replace(/<title>[\s\S]*?<\/title>/, '')
      .replaceAll('currentColor', color)
      // A root fill colours paths without their own; skipped when the root already has one.
      .replace(/<svg\b(?![^>]*\sfill=)/, `<svg fill="${color}"`),
  )
}

/** Logo aspect ratio from the SVG viewBox, so the <img> gets both dimensions. */
export function svgRatio(src: string | undefined) {
  if (!src) return 1
  const svg = Buffer.from(src.split(',')[1] ?? '', 'base64').toString()
  const [, , width = 1, height = 1] =
    /viewBox="([^"]+)"/.exec(svg)?.[1]?.split(/\s+/).map(Number) ?? []
  return width / height
}

/** Smaller type for longer titles, so three lines always fit. */
export const titleSize = (title: string, sizes: [number, number, number] = [76, 64, 52]) =>
  title.length <= 40 ? sizes[0] : title.length <= 70 ? sizes[1] : sizes[2]

export function OgFrame({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px 72px',
        backgroundColor: INK,
        color: PAPER,
        fontFamily: 'Geist',
        position: 'relative',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- Satori, not HTML */}
      <img
        src={BACKGROUND}
        width={OG_SIZE.width}
        height={OG_SIZE.height}
        style={{ position: 'absolute', top: 0, left: 0 }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- Satori, not HTML */}
      <img src={LOGO} width={198} height={42} />
      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 940 }}>{children}</div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          minHeight: 40,
          fontSize: 26,
          color: MUTED,
        }}
      >
        {footer}
      </div>
    </div>
  )
}

export function Eyebrow({ children, color = SIGNAL }: { children: ReactNode; color?: string }) {
  return (
    <div style={{ display: 'flex', fontSize: 28, color, marginBottom: 20, letterSpacing: 0.5 }}>
      {children}
    </div>
  )
}

export function Title({ children, fontSize }: { children: string; fontSize?: number }) {
  return (
    <div
      style={{
        display: 'block',
        fontFamily: 'Bricolage Grotesque',
        fontSize: fontSize ?? titleSize(children),
        lineHeight: 1.08,
        letterSpacing: -1,
        lineClamp: 3,
      }}
    >
      {children}
    </div>
  )
}

export function Pill({ children, color }: { children: ReactNode; color: string }) {
  return (
    <div
      style={{
        display: 'flex',
        padding: '6px 18px',
        borderRadius: 999,
        border: `2px solid ${color}`,
        color,
        fontSize: 24,
      }}
    >
      {children}
    </div>
  )
}

export function ogImage(element: ReactElement) {
  return new ImageResponse(element, {
    ...OG_SIZE,
    fonts: [
      { name: 'Bricolage Grotesque', data: display, weight: 700, style: 'normal' },
      { name: 'Geist', data: sans, weight: 500, style: 'normal' },
    ],
  })
}
