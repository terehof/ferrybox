import { cn } from '@/lib/cn'

const variants = {
  primary: 'bg-cta text-cta-fg hover:bg-cta-hover',
  secondary: 'border border-border bg-surface text-fg hover:border-fg-muted',
  ghost: 'text-fg hover:bg-fg/5',
} as const

const sizes = {
  sm: 'h-9 px-3.5 text-small',
  md: 'h-11 px-5',
} as const

export type ButtonVariant = keyof typeof variants
export type ButtonSize = keyof typeof sizes

export interface ButtonStyleProps {
  variant?: ButtonVariant | undefined
  size?: ButtonSize | undefined
}

export function buttonVariants({ variant = 'primary', size = 'md' }: ButtonStyleProps = {}) {
  return cn(
    'rounded-control inline-flex shrink-0 items-center justify-center gap-2 font-medium whitespace-nowrap transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50',
    variants[variant],
    sizes[size],
  )
}
