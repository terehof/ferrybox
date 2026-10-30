'use client'
// Client: interactive seat calculator. All maths is in calculate.ts; this file only renders it.

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'

import { ButtonLink } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { formatUsd } from '@/lib/format'

import {
  calculate,
  clampSeats,
  MAX_SEATS,
  MAX_SELF_SERVE_SEATS,
  MAX_STORAGE_TB,
  MIN_SEATS,
  STORAGE_TB_CENTS,
  type Billing,
  type PaidPlan,
  type PlanPrices,
} from './calculate'
import { PAID_PLANS } from './plans'
import { useBilling } from './use-billing'

const DEFAULTS = { seats: 10, plan: 'studio' as PaidPlan, storage: 0, sso: false }
const URL_DEBOUNCE_MS = 300
const ANNOUNCE_DELAY_MS = 500

interface Props {
  prices: PlanPrices
  planNames: Record<PaidPlan, string>
  defaultBilling: Billing
  salesHref: string
}

function readUrlState() {
  const params = new URLSearchParams(window.location.search)
  const seats = Number(params.get('seats'))
  const plan = params.get('plan')
  const storage = Number(params.get('storage'))
  return {
    seats: params.has('seats') ? clampSeats(seats) : DEFAULTS.seats,
    plan: PAID_PLANS.find((candidate) => candidate === plan) ?? DEFAULTS.plan,
    storage: Number.isFinite(storage) ? Math.min(MAX_STORAGE_TB, Math.max(0, storage)) : 0,
    sso: params.get('sso') === '1',
  }
}

function writeUrlState(state: typeof DEFAULTS) {
  const url = new URL(window.location.href)
  const set = (key: string, value: string, isDefault: boolean) => {
    if (isDefault) url.searchParams.delete(key)
    else url.searchParams.set(key, value)
  }
  set('seats', String(state.seats), state.seats === DEFAULTS.seats)
  set('plan', state.plan, state.plan === DEFAULTS.plan)
  set('storage', String(state.storage), state.storage === DEFAULTS.storage)
  set('sso', '1', !state.sso)
  window.history.replaceState(window.history.state, '', url)
}

function Range({
  label,
  value,
  min,
  max,
  onChange,
  valueText,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  valueText: string
}) {
  const fill = ((value - min) / (max - min)) * 100
  return (
    <input
      type="range"
      className="range"
      aria-label={label}
      aria-valuetext={valueText}
      min={min}
      max={max}
      step={1}
      value={value}
      style={{ '--fill': `${fill}%` } as React.CSSProperties}
      onChange={(event) => {
        onChange(Number(event.target.value))
      }}
    />
  )
}

export function PricingCalculator({ prices, planNames, defaultBilling, salesHref }: Props) {
  const [billing] = useBilling(defaultBilling)
  const [state, setState] = useState(DEFAULTS)
  const [seatsDraft, setSeatsDraft] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const restored = useRef(false)
  const ids = { seats: useId(), plan: useId(), sso: useId() }

  const update = (patch: Partial<typeof DEFAULTS>) => {
    setState((current) => ({ ...current, ...patch }))
  }

  // Restore from the URL after hydration, so the server HTML and first client render match.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL
    setState(readUrlState())
    restored.current = true
  }, [])

  useEffect(() => {
    if (!restored.current) return
    const timer = window.setTimeout(() => {
      writeUrlState(state)
    }, URL_DEBOUNCE_MS)
    return () => {
      window.clearTimeout(timer)
    }
  }, [state])

  const input = { seats: state.seats, billing, plan: state.plan, extraStorageTb: state.storage }
  const result = useMemo(
    () => calculate({ ...input, needsSso: state.sso }, prices),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `input` is rebuilt from these
    [state, billing, prices],
  )
  const annualSaving = useMemo(
    () =>
      billing === 'monthly'
        ? calculate({ ...input, billing: 'annual' }, prices).savingsVsMonthly
        : result.savingsVsMonthly,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `input` is rebuilt from these
    [state, billing, prices, result],
  )
  const enterprise = result.recommendation === 'enterprise'
  const planName = planNames[state.plan]

  const summary = enterprise
    ? `Over ${MAX_SELF_SERVE_SEATS} seats: talk to sales for Enterprise pricing.`
    : `${formatUsd(result.monthlyTotal)} a month for ${result.billedSeats} seats on ${planName}, billed ${billing === 'annual' ? 'annually' : 'monthly'}.`

  // Screen readers hear the total once the user stops dragging, not on every step.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAnnouncement(summary)
    }, ANNOUNCE_DELAY_MS)
    return () => {
      window.clearTimeout(timer)
    }
  }, [summary])

  function commitSeatsDraft() {
    if (seatsDraft === null) return
    update({ seats: clampSeats(Number.parseInt(seatsDraft, 10)) })
    setSeatsDraft(null)
  }

  function onPlanKeyDown(event: KeyboardEvent) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
    event.preventDefault()
    const next = state.plan === 'studio' ? 'agency' : 'studio'
    update({ plan: next })
    document.getElementById(`${ids.plan}-${next}`)?.focus()
  }

  const notes: string[] = []
  if (!enterprise && result.recommendation === 'free') {
    notes.push('Up to 2 seats? The Free plan covers you at $0.')
  }
  if (!enterprise && result.enforcedMinimum) {
    notes.push(
      `${planName} starts at ${String(result.billedSeats)} seats, so this is the price for ${String(result.billedSeats)}.`,
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-8 rounded-card border border-border bg-surface p-6 sm:p-8">
        <div>
          <div className="flex items-center justify-between gap-4">
            <label htmlFor={ids.seats} className="font-medium">
              Team seats
            </label>
            <input
              id={ids.seats}
              type="number"
              inputMode="numeric"
              min={MIN_SEATS}
              max={MAX_SEATS}
              value={seatsDraft ?? state.seats}
              onChange={(event) => {
                const draft = event.target.value
                setSeatsDraft(draft)
                const value = Number(draft)
                if (Number.isInteger(value) && value >= MIN_SEATS && value <= MAX_SEATS) {
                  update({ seats: value })
                }
              }}
              onBlur={commitSeatsDraft}
              onKeyDown={(event) => {
                if (event.key === 'Enter') commitSeatsDraft()
              }}
              className="h-10 w-20 rounded-control border border-border bg-bg px-3 text-right tabular-nums"
            />
          </div>
          <Range
            label="Team seats"
            value={state.seats}
            min={MIN_SEATS}
            max={MAX_SEATS}
            valueText={`${String(state.seats)} seats`}
            onChange={(seats) => {
              setSeatsDraft(null)
              update({ seats })
            }}
          />
          <p className="mt-1 flex justify-between text-small text-fg-muted">
            <span>{MIN_SEATS}</span>
            <span>{MAX_SEATS}</span>
          </p>
        </div>

        <div>
          <p id={ids.plan} className="mb-3 font-medium">
            Plan
          </p>
          <div
            role="radiogroup"
            aria-labelledby={ids.plan}
            onKeyDown={onPlanKeyDown}
            className="grid grid-cols-2 gap-1 rounded-control border border-border bg-bg p-1"
          >
            {PAID_PLANS.map((plan) => {
              const checked = state.plan === plan
              return (
                <button
                  key={plan}
                  id={`${ids.plan}-${plan}`}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  tabIndex={checked ? 0 : -1}
                  onClick={() => {
                    update({ plan })
                  }}
                  className={cn(
                    'h-10 rounded-[6px] text-small font-medium transition-colors duration-150',
                    checked ? 'bg-fg text-bg' : 'text-fg-muted hover:text-fg',
                  )}
                >
                  {planNames[plan]}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <p id={ids.sso} className="font-medium">
              Need SSO?
            </p>
            <p className="text-small text-fg-muted">Google and Microsoft sign-in for your team</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.sso}
            aria-labelledby={ids.sso}
            onClick={() => {
              update({ sso: !state.sso })
            }}
            className={cn(
              'relative h-7 w-12 shrink-0 rounded-full transition-colors duration-150',
              state.sso ? 'bg-accent' : 'bg-fg/20',
            )}
          >
            <span
              className={cn(
                'absolute top-1 left-1 size-5 rounded-full bg-white shadow-sm transition-transform duration-150',
                state.sso && 'translate-x-5',
              )}
            />
          </button>
        </div>

        <div>
          <div className="flex items-center justify-between gap-4">
            <span className="font-medium">Extra storage</span>
            <span className="text-small text-fg-muted tabular-nums">
              {state.storage} TB · {formatUsd(state.storage * STORAGE_TB_CENTS, { whole: true })}/mo
            </span>
          </div>
          <Range
            label="Extra storage in terabytes"
            value={state.storage}
            min={0}
            max={MAX_STORAGE_TB}
            valueText={`${String(state.storage)} terabytes`}
            onChange={(storage) => {
              update({ storage })
            }}
          />
        </div>
      </div>

      <div className="dark flex flex-col rounded-card border border-border bg-bg p-6 text-fg sm:p-8">
        {enterprise ? (
          <div className="flex flex-1 flex-col justify-center gap-4">
            <p className="text-h3">Over {MAX_SELF_SERVE_SEATS} seats? Let&apos;s talk.</p>
            <p className="text-fg-muted">
              Enterprise adds volume pricing, SAML SSO, data residency and a named success manager.
            </p>
            <ButtonLink href={salesHref} className="self-start">
              Talk to sales
            </ButtonLink>
          </div>
        ) : (
          <>
            <p className="text-small text-fg-muted">
              {planName}, billed {billing === 'annual' ? 'annually' : 'monthly'}
            </p>
            <p className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-h1 leading-none tabular-nums">
                {formatUsd(result.monthlyTotal, { whole: true })}
              </span>
              <span className="text-fg-muted">/ month</span>
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-6 text-small">
              <div>
                <dt className="text-fg-muted">Per seat</dt>
                <dd className="mt-1 font-medium tabular-nums">
                  {formatUsd(result.perSeatEffective)}
                </dd>
              </div>
              <div>
                <dt className="text-fg-muted">Per year</dt>
                <dd className="mt-1 font-medium tabular-nums">
                  {formatUsd(result.annualTotal, { whole: true })}
                </dd>
              </div>
            </dl>
            {annualSaving > 0 && (
              <p className="mt-6 rounded-control bg-success/15 px-3 py-2 text-small text-success">
                {billing === 'annual'
                  ? `You save ${formatUsd(annualSaving, { whole: true })} a year with annual billing.`
                  : `Switch to annual billing to save ${formatUsd(annualSaving, { whole: true })} a year.`}
              </p>
            )}
            {notes.map((note) => (
              <p key={note} className="mt-3 text-small text-fg-muted">
                {note}
              </p>
            ))}
            {state.sso && state.plan === 'studio' && (
              <p className="mt-3 text-small text-fg-muted">
                SSO comes with {planNames.agency}.{' '}
                <button
                  type="button"
                  className="font-medium text-fg underline underline-offset-4"
                  onClick={() => {
                    update({ plan: 'agency' })
                  }}
                >
                  Switch to {planNames.agency}
                </button>
              </p>
            )}
            <details className="group mt-auto border-t border-border pt-4 [&:not(:first-child)]:mt-6">
              <summary className="cursor-pointer list-none text-small font-medium [&::-webkit-details-marker]:hidden">
                How we got this number{' '}
                <span
                  aria-hidden
                  className="inline-block transition-transform group-open:rotate-90"
                >
                  ›
                </span>
              </summary>
              <table className="mt-3 w-full text-small">
                <caption className="sr-only">Monthly price breakdown</caption>
                <tbody>
                  {result.lines.map((line) => (
                    <tr key={line.label}>
                      <th scope="row" className="py-1 text-left font-normal text-fg-muted">
                        {line.label}
                      </th>
                      <td className="py-1 text-right tabular-nums">{formatUsd(line.amount)}</td>
                    </tr>
                  ))}
                  <tr className="border-t border-border">
                    <th scope="row" className="pt-2 text-left font-medium">
                      Per month
                    </th>
                    <td className="pt-2 text-right font-medium tabular-nums">
                      {formatUsd(result.monthlyTotal)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </details>
          </>
        )}
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </div>
  )
}
