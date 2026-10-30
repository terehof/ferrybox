import { formatUsd } from '@/lib/format'

/*
 * Seat pricing, as a pure function so the rules can be tested without the UI.
 * Prices come from Sanity (converted to cents by the caller); the rules live here.
 * All money is integer cents. See docs/05-interactive-features.md § 2.
 */

export type Billing = 'monthly' | 'annual'
export type PaidPlan = 'studio' | 'agency'
export type Recommendation = 'free' | PaidPlan | 'enterprise'

export interface PlanPrice {
  /** Per seat per month, billed monthly. */
  monthlyCents: number
  /** Per seat per month, billed annually. */
  annualCents: number
  minSeats: number
}

export type PlanPrices = Record<PaidPlan, PlanPrice>

export interface Input {
  seats: number
  billing: Billing
  plan: PaidPlan
  extraStorageTb: number
  needsSso?: boolean
}

export interface Line {
  label: string
  amount: number
}

export interface Output {
  perSeatEffective: number
  /** What you pay per month (annual billing: the monthly equivalent). */
  monthlyTotal: number
  annualTotal: number
  /** Per year; 0 when billing is monthly. */
  savingsVsMonthly: number
  lines: Line[]
  recommendation: Recommendation
  /** Seats were raised to the plan minimum. */
  enforcedMinimum: boolean
  /** Seats actually billed (after the minimum). */
  billedSeats: number
}

export const MIN_SEATS = 1
export const MAX_SEATS = 200
export const MAX_FREE_SEATS = 2
export const MAX_SELF_SERVE_SEATS = 150
export const MAX_STORAGE_TB = 20
export const STORAGE_TB_CENTS = 1000

/** Marginal volume bands, like tax brackets: each band's discount applies only to its seats. */
export const BANDS = [
  { from: 1, to: 25, discount: 0 },
  { from: 26, to: 100, discount: 0.1 },
  { from: 101, to: MAX_SELF_SERVE_SEATS, discount: 0.15 },
] as const

export function clampSeats(value: number) {
  if (!Number.isFinite(value)) return MIN_SEATS
  return Math.min(MAX_SEATS, Math.max(MIN_SEATS, Math.round(value)))
}

function clampStorage(value: number) {
  if (!Number.isFinite(value)) return 0
  return Math.min(MAX_STORAGE_TB, Math.max(0, Math.round(value)))
}

function seatLines(seats: number, priceCents: number): Line[] {
  return BANDS.flatMap(({ from, to, discount }) => {
    const count = Math.min(seats, to) - from + 1
    if (count <= 0) return []
    const unit = Math.round(priceCents * (1 - discount))
    const off = discount ? ` (${Math.round(discount * 100)}% off)` : ''
    return [
      {
        label: `${count} ${count === 1 ? 'seat' : 'seats'} × ${formatUsd(unit)}${off}`,
        amount: count * unit,
      },
    ]
  })
}

const sum = (lines: Line[]) => lines.reduce((total, line) => total + line.amount, 0)

function seatCost(seats: number, price: PlanPrice, billing: Billing) {
  const billedSeats = Math.max(seats, price.minSeats)
  const unit = billing === 'annual' ? price.annualCents : price.monthlyCents
  return { billedSeats, lines: seatLines(billedSeats, unit) }
}

function recommend(seats: number, needsSso: boolean, prices: PlanPrices): Recommendation {
  if (seats > MAX_SELF_SERVE_SEATS) return 'enterprise'
  if (seats <= MAX_FREE_SEATS && !needsSso) return 'free'
  if (needsSso) return 'agency'
  const studio = sum(seatCost(seats, prices.studio, 'monthly').lines)
  const agency = sum(seatCost(seats, prices.agency, 'monthly').lines)
  return agency < studio ? 'agency' : 'studio'
}

export function calculate(input: Input, prices: PlanPrices): Output {
  const seats = clampSeats(input.seats)
  const storageTb = clampStorage(input.extraStorageTb)
  const recommendation = recommend(seats, input.needsSso ?? false, prices)

  if (recommendation === 'enterprise') {
    return {
      perSeatEffective: 0,
      monthlyTotal: 0,
      annualTotal: 0,
      savingsVsMonthly: 0,
      lines: [],
      recommendation,
      enforcedMinimum: false,
      billedSeats: seats,
    }
  }

  const price = prices[input.plan]
  const { billedSeats, lines } = seatCost(seats, price, input.billing)
  const seatsTotal = sum(lines)
  const storageTotal = storageTb * STORAGE_TB_CENTS
  if (storageTb) {
    lines.push({
      label: `${storageTb} TB extra storage × ${formatUsd(STORAGE_TB_CENTS)}`,
      amount: storageTotal,
    })
  }

  const monthlyTotal = seatsTotal + storageTotal
  // Storage costs the same either way, so the saving is the seat difference alone.
  const savingsVsMonthly =
    input.billing === 'annual'
      ? (sum(seatCost(seats, price, 'monthly').lines) - seatsTotal) * 12
      : 0

  return {
    perSeatEffective: Math.round(seatsTotal / billedSeats),
    monthlyTotal,
    annualTotal: monthlyTotal * 12,
    savingsVsMonthly,
    lines,
    recommendation,
    enforcedMinimum: billedSeats > seats,
    billedSeats,
  }
}
