'use client' // Error boundaries must be Client Components.

import { ErrorMessage, type ErrorBoundaryProps } from '@/components/layout/ErrorMessage'
import { ThemeProvider } from '@/components/layout/ThemeProvider'
import { fontVariables } from '@/styles/fonts'

import './globals.css'

// Replaces the root layout when it (or the (site) layout, e.g. a failed settings fetch)
// throws, so it brings its own document, styles and theme. No header or footer: they
// depend on the settings that may be what failed.
export default function GlobalError(props: ErrorBoundaryProps) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-bg text-fg">
        <title>Something went wrong – Ferrybox</title>
        <ThemeProvider>
          <main className="flex-1">
            <ErrorMessage {...props} />
          </main>
        </ThemeProvider>
      </body>
    </html>
  )
}
