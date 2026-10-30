'use client' // Reads and sets the theme stored by next-themes.

import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'

import { cn } from '@/lib/cn'

const options = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
] as const

const noop = () => undefined
const subscribe = () => noop

// The stored theme is unknown during SSR, so nothing is marked as selected until hydration.
function useIsHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const hydrated = useIsHydrated()

  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full border border-border p-0.5',
        className,
      )}
    >
      {options.map(({ value, label, Icon }) => {
        const checked = hydrated && theme === value
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={label}
            title={label}
            onClick={() => {
              setTheme(value)
            }}
            className={cn(
              'inline-flex size-7 items-center justify-center rounded-full text-fg-muted transition-colors duration-150 hover:text-fg',
              checked && 'bg-surface text-fg',
            )}
          >
            <Icon aria-hidden className="size-4" strokeWidth={1.75} />
          </button>
        )
      })}
    </div>
  )
}
