'use client'
// Client: Cloudflare Turnstile, rendered explicitly. The script loads when this mounts (step 3),
// so it stays off the first two steps and every other page. The widget puts its token in a hidden
// `cf-turnstile-response` input inside the form, which the Server Action verifies.

import { useTheme } from 'next-themes'
import { useEffect, useRef, useState } from 'react'

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

interface Turnstile {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string
      theme: 'light' | 'dark'
      action?: string
      'error-callback'?: () => void
    },
  ) => string | undefined
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: Turnstile
  }
}

let loading: Promise<Turnstile> | undefined

function loadTurnstile() {
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => {
      if (window.turnstile) resolve(window.turnstile)
      else reject(new Error('Turnstile did not initialise'))
    }
    script.onerror = () => {
      loading = undefined
      script.remove()
      reject(new Error('Turnstile failed to load'))
    }
    document.head.append(script)
  })
  return loading
}

export function TurnstileWidget({ siteKey }: { siteKey: string }) {
  const container = useRef<HTMLDivElement>(null)
  const { resolvedTheme } = useTheme()
  const theme = resolvedTheme === 'dark' ? 'dark' : 'light'
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let widgetId: string | undefined
    let cancelled = false
    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !container.current) return
        widgetId = turnstile.render(container.current, {
          sitekey: siteKey,
          theme,
          action: 'book-demo',
          'error-callback': () => {
            setFailed(true)
          },
        })
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
      if (widgetId) window.turnstile?.remove(widgetId)
    }
  }, [siteKey, theme])

  return (
    <div>
      {/* The managed widget is 65px tall; reserving it keeps the submit button from jumping. */}
      <div ref={container} className="min-h-[65px]" />
      {failed && (
        <p className="mt-2 text-small text-danger">
          The spam check didn&apos;t load. Check your connection or ad blocker, then reload the
          page.
        </p>
      )}
    </div>
  )
}
