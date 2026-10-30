import { describe, expect, it } from 'vitest'

import { calculate, clampSeats, type Input, type PlanPrices } from './calculate'

// Seed prices: Studio $25 / $20, Agency $40 / $32 per seat per month.
const prices: PlanPrices = {
  studio: { monthlyCents: 2500, annualCents: 2000, minSeats: 3 },
  agency: { monthlyCents: 4000, annualCents: 3200, minSeats: 10 },
}

const run = (input: Partial<Input>) =>
  calculate({ seats: 10, billing: 'annual', plan: 'studio', extraStorageTb: 0, ...input }, prices)

describe('volume bands', () => {
  it.each([
    [25, 25 * 2000],
    [26, 25 * 2000 + 1800],
    [100, 25 * 2000 + 75 * 1800],
    [101, 25 * 2000 + 75 * 1800 + 1700],
    [150, 25 * 2000 + 75 * 1800 + 50 * 1700],
  ])('%i seats cost %i cents a month', (seats, cents) => {
    expect(run({ seats }).monthlyTotal).toBe(cents)
  })

  it('explains each band on its own line', () => {
    expect(run({ seats: 101 }).lines).toEqual([
      { label: '25 seats × $20.00', amount: 50_000 },
      { label: '75 seats × $18.00 (10% off)', amount: 135_000 },
      { label: '1 seat × $17.00 (15% off)', amount: 1700 },
    ])
  })

  it('sends teams above 150 seats to sales and hides totals', () => {
    const result = run({ seats: 151 })
    expect(result.recommendation).toBe('enterprise')
    expect(result.monthlyTotal).toBe(0)
    expect(result.lines).toEqual([])
  })
})

describe('plan minimums', () => {
  it('bills Agency for 10 seats when fewer are chosen', () => {
    const result = run({ seats: 4, plan: 'agency', billing: 'monthly' })
    expect(result.enforcedMinimum).toBe(true)
    expect(result.billedSeats).toBe(10)
    expect(result.monthlyTotal).toBe(10 * 4000)
  })

  it('bills Studio for 3 seats when 1 is chosen', () => {
    expect(run({ seats: 1 })).toMatchObject({ billedSeats: 3, monthlyTotal: 3 * 2000 })
  })

  it('does not flag seats at the minimum', () => {
    expect(run({ seats: 10, plan: 'agency' }).enforcedMinimum).toBe(false)
  })
})

describe('billing', () => {
  it('uses the monthly price and shows no savings when billed monthly', () => {
    const result = run({ seats: 25, billing: 'monthly' })
    expect(result.monthlyTotal).toBe(25 * 2500)
    expect(result.savingsVsMonthly).toBe(0)
  })

  it('reports the yearly saving of annual billing', () => {
    const result = run({ seats: 25 })
    expect(result.annualTotal).toBe(12 * 25 * 2000)
    expect(result.savingsVsMonthly).toBe(12 * 25 * (2500 - 2000))
  })

  it('compares savings across bands, not at list price', () => {
    const monthly = run({ seats: 40, billing: 'monthly' }).monthlyTotal
    const annual = run({ seats: 40 }).monthlyTotal
    expect(run({ seats: 40 }).savingsVsMonthly).toBe((monthly - annual) * 12)
  })
})

describe('storage', () => {
  it('adds $10 per TB a month, without discount', () => {
    const result = run({ seats: 25, extraStorageTb: 3 })
    expect(result.monthlyTotal).toBe(25 * 2000 + 3000)
    expect(result.lines.at(-1)).toEqual({ label: '3 TB extra storage × $10.00', amount: 3000 })
  })

  it('leaves storage out of the per-seat price and the savings', () => {
    const result = run({ seats: 25, extraStorageTb: 5 })
    expect(result.perSeatEffective).toBe(2000)
    expect(result.savingsVsMonthly).toBe(run({ seats: 25 }).savingsVsMonthly)
  })

  it('clamps storage to 0–20 TB', () => {
    expect(run({ extraStorageTb: 50 }).lines.at(-1)?.amount).toBe(20 * 1000)
    expect(run({ extraStorageTb: -2 }).lines).toHaveLength(1)
  })
})

describe('rounding', () => {
  it('rounds discounted seat prices to whole cents', () => {
    const odd: PlanPrices = { ...prices, studio: { ...prices.studio, annualCents: 1999 } }
    const result = calculate(
      { seats: 101, billing: 'annual', plan: 'studio', extraStorageTb: 0 },
      odd,
    )
    // 1999 × 0.9 = 1799.1 → 1799; 1999 × 0.85 = 1699.15 → 1699
    expect(result.monthlyTotal).toBe(25 * 1999 + 75 * 1799 + 1699)
    expect(Number.isInteger(result.perSeatEffective)).toBe(true)
  })

  it('blends the per-seat price across bands', () => {
    expect(run({ seats: 50 }).perSeatEffective).toBe(Math.round((25 * 2000 + 25 * 1800) / 50))
  })
})

describe('recommendation', () => {
  it.each([
    [{ seats: 2 }, 'free'],
    [{ seats: 5 }, 'studio'],
    [{ seats: 40 }, 'studio'],
    [{ seats: 5, needsSso: true }, 'agency'],
    [{ seats: 2, needsSso: true }, 'agency'],
    [{ seats: 151, needsSso: true }, 'enterprise'],
  ] as const)('%o → %s', (input, expected) => {
    expect(run(input).recommendation).toBe(expected)
  })

  it('picks the cheaper plan that meets the minimum', () => {
    const cheapAgency: PlanPrices = { ...prices, agency: { ...prices.agency, monthlyCents: 2000 } }
    const input = { seats: 20, billing: 'annual', plan: 'studio', extraStorageTb: 0 } as const
    expect(calculate(input, cheapAgency).recommendation).toBe('agency')
  })
})

describe('clampSeats', () => {
  it.each([
    [0, 1],
    [-5, 1],
    [Number.NaN, 1],
    [1000, 200],
    [12.6, 13],
  ])('%d → %d', (value, expected) => {
    expect(clampSeats(value)).toBe(expected)
  })
})
