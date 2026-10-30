import type { Metadata, Viewport } from 'next'

import { ThemeProvider } from '@/components/layout/ThemeProvider'
import { env } from '@/lib/env'
import { fontVariables } from '@/styles/fonts'

import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: 'Ferrybox – the client portal for agencies',
  description:
    'The client portal where agencies share work, collect approvals and get paid – without the email chain.',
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
