import { GeistSans } from 'geist/font/sans'
import { Bricolage_Grotesque } from 'next/font/google'
import localFont from 'next/font/local'

// Preloaded: the display face and Geist Sans (one variable file covers every weight).
export const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['opsz'],
  display: 'swap',
  variable: '--font-bricolage',
})

export const geistSans = GeistSans

// Same file the `geist` package ships, loaded here so it isn't preloaded – mono only
// appears in tables and the changelog, never above the fold.
export const geistMono = localFont({
  src: '../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2',
  variable: '--font-geist-mono',
  weight: '100 900',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})

export const fontVariables = [bricolage.variable, geistSans.variable, geistMono.variable].join(' ')
