import { expect, test } from '@playwright/test'

import { calculate } from '@/features/pricing/calculate'
import { formatUsd } from '@/lib/format'

test('home renders without errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })

  const response = await page.goto('/')
  expect(response?.status()).toBe(200)
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.getByRole('banner')).toBeVisible()
  await expect(page.getByRole('contentinfo')).toBeVisible()
  await expect(page.getByRole('link', { name: /book a demo/i }).first()).toBeVisible()

  await page.waitForLoadState('networkidle')
  expect(errors).toEqual([])
})

test('pricing calculator matches calculate()', async ({ page }) => {
  await page.goto('/pricing?billing=monthly')
  const seats = page.getByRole('spinbutton', { name: 'Team seats' })
  await expect(seats).toHaveValue('10')

  // The Studio seat price comes from Sanity: read it off the breakdown, check the rest.
  await page.getByText('How we got this number').click()
  const firstLine = page.getByRole('rowheader', { name: /^10 seats × / })
  const unitText = (await firstLine.textContent())?.match(/\$([\d,.]+)/)?.[1]
  expect(unitText).toBeDefined()
  const unitCents = Math.round(Number(unitText?.replaceAll(',', '')) * 100)
  const price = { monthlyCents: unitCents, annualCents: unitCents, minSeats: 1 }

  // 30 seats crosses into the 10% band; 3 TB of extra storage adds its own line.
  await seats.fill('30')
  await seats.press('Enter')
  await page.getByRole('slider', { name: 'Extra storage in terabytes' }).fill('3')

  const expected = calculate(
    { seats: 30, billing: 'monthly', plan: 'studio', extraStorageTb: 3 },
    { studio: price, agency: price },
  )
  expect(expected.lines).toHaveLength(3)
  for (const line of expected.lines) {
    await expect(page.getByRole('row', { name: line.label })).toContainText(formatUsd(line.amount))
  }
  await expect(
    page.getByText(formatUsd(expected.monthlyTotal, { whole: true })).first(),
  ).toBeVisible()
  await expect(page.getByText(formatUsd(expected.annualTotal, { whole: true }))).toBeVisible()
  await expect(page).toHaveURL(/seats=30/)
})

test('unknown URL returns a real 404', async ({ page, request }) => {
  const path = '/this-page-does-not-exist'
  // Self-hosted `next start` answers the first hit on an unknown slug with the postponed
  // 200 shell, then 404s once that render is cached; Vercel 404s from the first hit.
  await expect.poll(async () => (await request.get(path)).status(), { timeout: 15_000 }).toBe(404)
  const response = await page.goto(path)
  expect(response?.status()).toBe(404)
  await expect(page.getByText('404', { exact: true })).toBeVisible()
  await expect(page.locator('h1')).toHaveCount(1)
})
