'use client' // next-themes keeps the chosen theme in React context and localStorage.

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import type { ReactNode } from 'react'

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      // color-scheme comes from tokens.css; the inline `light` this would set re-enables the
      // browser's forced dark mode.
      enableColorScheme={false}
    >
      {children}
    </NextThemesProvider>
  )
}
