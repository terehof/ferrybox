import type { Metadata, Viewport } from 'next'

import { ThemeProvider } from '@/components/layout/ThemeProvider'
import { DEFAULT_TITLE, indexingAllowed, SITE_NAME, TITLE_TEMPLATE } from '@/features/seo/metadata'
import { env } from '@/lib/env'
import { getSettings } from '@/sanity/fetch'
import { fontVariables } from '@/styles/fonts'

import './globals.css'

// Site-wide defaults. Routes override them through buildMetadata (src/features/seo/metadata.ts).
export async function generateMetadata(): Promise<Metadata> {
  const { defaultSeo, description } = await getSettings()
  const title = defaultSeo?.title ?? DEFAULT_TITLE
  return {
    metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
    title: { default: title, template: TITLE_TEMPLATE },
    description: defaultSeo?.description ?? description,
    applicationName: SITE_NAME,
    ...(!indexingAllowed() && { robots: { index: false, follow: false } }),
    openGraph: {
      siteName: SITE_NAME,
      type: 'website',
      locale: 'en_US',
      title: { default: title, template: TITLE_TEMPLATE },
    },
    twitter: { card: 'summary_large_image' },
  }
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f5f0' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1420' },
  ],
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // next-themes sets the theme class before hydration, so the server markup differs on purpose.
    <html lang="en" className={`${fontVariables} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-bg text-fg">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
