'use client'
// Client: copies a heading's "#" link to the clipboard and announces it. The links are plain
// anchors rendered on the server, so without JS they still jump to the section.

import { useEffect, useRef, useState } from 'react'

const TOAST_MS = 2000

export function CopyLinkToast() {
  const [message, setMessage] = useState('')
  const timer = useRef<number>(undefined)

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[data-copy-link]')
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return
      // The default jump still happens; the copy is a bonus on top.
      navigator.clipboard.writeText(link.href).then(
        () => {
          setMessage('Link copied')
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(() => {
            setMessage('')
          }, TOAST_MS)
        },
        () => undefined,
      )
    }
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('click', onClick)
      window.clearTimeout(timer.current)
    }
  }, [])

  // The live region stays mounted so screen readers pick up the change.
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
    >
      {message && (
        <span className="rounded-full bg-fg px-4 py-2 text-small font-medium text-bg shadow-lg">
          {message}
        </span>
      )}
    </div>
  )
}
