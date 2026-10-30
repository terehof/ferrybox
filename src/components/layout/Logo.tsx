import { cn } from '@/lib/cn'

// Inline lockup from brand/logo: the mark keeps its orange, the wordmark follows the text colour.
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="3 4 198 42"
      role="img"
      aria-label="Ferrybox"
      className={cn('h-7 w-auto', className)}
    >
      <path
        fill="var(--color-signal-500)"
        fillRule="evenodd"
        d="M14 6h20a2 2 0 0 1 2 2v16h7l-5 10a6 6 0 0 1-5.4 3.3H15.4A6 6 0 0 1 10 34L5 24h7V8a2 2 0 0 1 2-2Zm3 5v13h14V11H17ZM5 40c3-2 6-2 9 0s6 2 10 0 7-2 10 0 6 2 9 0v4c-3 2-6 2-9 0s-6-2-10 0-7 2-10 0-6-2-9 0v-4Z"
      />
      <path
        transform="translate(55 0)"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 32V15c0-5 2-8 7-8h3M2 18h12 M18 25h15c0-5-3-8-7-8-5 0-8 4-8 9s3 8 8 8c3 0 5-1 7-3 M40 34V18m0 7c0-5 3-8 8-8 M53 34V18m0 7c0-5 3-8 8-8 M65 18l7 16 7-16M72 34l-4 9 M85 8v26m0-8c0-5 3-9 8-9s8 4 8 9-3 8-8 8-8-3-8-8 M107 26c0-5 3-9 8-9s8 4 8 9-3 8-8 8-8-3-8-8 M129 18l14 16m0-16-14 16"
      />
    </svg>
  )
}
