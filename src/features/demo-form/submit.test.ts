import { render } from '@react-email/components'
import { describe, expect, it, vi, type Mock } from 'vitest'

import {
  MESSAGES,
  MIN_FILL_MS,
  submitDemoRequestWith,
  type OutgoingEmail,
  type SubmitDeps,
} from './submit'
import { verifyTurnstile } from './turnstile'

const NOW = 1_800_000_000_000

function form(overrides: Record<string, string | string[] | undefined> = {}) {
  const fields: Record<string, string | string[] | undefined> = {
    firstName: 'Maya',
    lastName: 'Lindqvist',
    email: 'maya@northfold.studio',
    company: 'Northfold',
    website: 'northfold.studio',
    teamSize: '10-24',
    role: 'Operations',
    tools: ['Slack', 'Figma'],
    painPoint: 'Approvals take too long',
    message: 'Hello',
    plan: 'enterprise',
    company_url: '',
    startedAt: String(NOW - 60_000),
    'cf-turnstile-response': 'token',
    ...overrides,
  }
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    for (const item of [value ?? []].flat()) data.append(key, item)
  }
  return data
}

interface TestDeps extends SubmitDeps {
  verifyTurnstile: Mock<(token: string) => Promise<boolean>>
  sendEmail: Mock<(email: OutgoingEmail) => Promise<void>>
  log: Mock<(event: Record<string, unknown>) => void>
}

function deps(overrides: Partial<TestDeps> = {}): TestDeps {
  return {
    allowFreeEmail: false,
    inbox: 'owner@example.com',
    verifyTurnstile: vi.fn(() => Promise.resolve(true)),
    sendEmail: vi.fn(() => Promise.resolve()),
    now: () => NOW,
    log: vi.fn(),
    ...overrides,
  }
}

/** A sendEmail that fails for the recipients `failFor` matches. */
const failingSend = (failFor: (to: string) => boolean) =>
  vi.fn((email: OutgoingEmail) =>
    failFor(email.to) ? Promise.reject(new Error('Resend down')) : Promise.resolve(),
  )

describe('submitDemoRequestWith', () => {
  it('sends both emails and returns success', async () => {
    const d = deps()
    const state = await submitDemoRequestWith(form(), d)

    expect(state).toEqual({ status: 'success', firstName: 'Maya', email: 'maya@northfold.studio' })
    expect(d.verifyTurnstile).toHaveBeenCalledWith('token')
    expect(d.sendEmail).toHaveBeenCalledTimes(2)
    expect(d.sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'owner@example.com',
        subject: 'New demo request – Northfold (10-24)',
        replyTo: 'maya@northfold.studio',
      }),
    )
    expect(d.sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'maya@northfold.studio',
        subject: 'Thanks, Maya – about your Ferrybox demo',
      }),
    )
  })

  it('renders every field into the owner email', async () => {
    const d = deps()
    await submitDemoRequestWith(form(), d)
    const owner = d.sendEmail.mock.calls.find(([email]) => email.to === 'owner@example.com')?.[0]
    expect(owner).toBeDefined()
    const text = await render(owner?.react, { plainText: true })
    for (const value of [
      'Maya Lindqvist',
      'https://northfold.studio',
      'Slack, Figma',
      'Hello',
      'enterprise',
    ]) {
      expect(text).toContain(value)
    }
  })

  it('returns field errors and echoes values without bot fields', async () => {
    const d = deps()
    const state = await submitDemoRequestWith(form({ email: 'maya@', teamSize: '' }), d)

    expect(state).toMatchObject({ status: 'error', message: MESSAGES.invalid })
    const { fieldErrors, values } = state as Extract<typeof state, { status: 'error' }>
    expect(Object.keys(fieldErrors)).toEqual(['email', 'teamSize'])
    expect(values).toMatchObject({
      firstName: 'Maya',
      email: 'maya@',
      tools: ['Slack', 'Figma'],
    })
    expect(state.status === 'error' && Object.keys(state.values)).not.toContain(
      'cf-turnstile-response',
    )
    expect(d.verifyTurnstile).not.toHaveBeenCalled()
    expect(d.sendEmail).not.toHaveBeenCalled()
  })

  it('applies the free email rule from deps', async () => {
    const strict = await submitDemoRequestWith(form({ email: 'maya@gmail.com' }), deps())
    expect(strict.status === 'error' && strict.fieldErrors.email).toMatch(/work email/)

    const lenient = await submitDemoRequestWith(
      form({ email: 'maya@gmail.com' }),
      deps({ allowFreeEmail: true }),
    )
    expect(lenient.status).toBe('success')
  })

  it('rejects a filled honeypot with the generic message', async () => {
    const d = deps()
    const state = await submitDemoRequestWith(form({ company_url: 'https://spam.example' }), d)
    expect(state).toMatchObject({ status: 'error', message: MESSAGES.spam, fieldErrors: {} })
    expect(d.sendEmail).not.toHaveBeenCalled()
  })

  it.each([
    ['too fast', String(NOW - MIN_FILL_MS + 1)],
    ['missing', undefined],
    ['not a number', 'soon'],
  ])('rejects a %s startedAt', async (_case, startedAt) => {
    const d = deps()
    const state = await submitDemoRequestWith(form({ startedAt }), d)
    expect(state).toMatchObject({ status: 'error', message: MESSAGES.spam })
    expect(d.verifyTurnstile).not.toHaveBeenCalled()
  })

  it('accepts a submission exactly at the minimum fill time', async () => {
    const state = await submitDemoRequestWith(
      form({ startedAt: String(NOW - MIN_FILL_MS) }),
      deps(),
    )
    expect(state.status).toBe('success')
  })

  it('asks for JavaScript when there is no Turnstile token', async () => {
    const d = deps()
    const state = await submitDemoRequestWith(form({ 'cf-turnstile-response': undefined }), d)
    expect(state).toMatchObject({ status: 'error', message: MESSAGES.noScript })
    expect(state.status === 'error' && state.values.firstName).toBe('Maya')
  })

  it('rejects a token Turnstile does not verify', async () => {
    const d = deps({ verifyTurnstile: vi.fn(() => Promise.resolve(false)) })
    const state = await submitDemoRequestWith(form(), d)
    expect(state).toMatchObject({ status: 'error', message: MESSAGES.spam })
    expect(d.sendEmail).not.toHaveBeenCalled()
  })

  it('fails when the owner email fails', async () => {
    const d = deps({
      sendEmail: failingSend((to) => to === 'owner@example.com'),
    })
    const state = await submitDemoRequestWith(form(), d)
    expect(state).toMatchObject({ status: 'error', message: MESSAGES.send })
    expect(d.log).toHaveBeenCalledWith(expect.objectContaining({ event: 'demo_request_failed' }))
  })

  it('still succeeds when only the confirmation fails, and logs it', async () => {
    const d = deps({
      sendEmail: failingSend((to) => to !== 'owner@example.com'),
    })
    const state = await submitDemoRequestWith(form(), d)
    expect(state.status).toBe('success')
    expect(d.log).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'demo_confirmation_failed' }),
    )
  })

  it('fails without sending when the inbox is not configured', async () => {
    const d = deps({ inbox: undefined })
    const state = await submitDemoRequestWith(form(), d)
    expect(state).toMatchObject({ status: 'error', message: MESSAGES.send })
    expect(d.sendEmail).not.toHaveBeenCalled()
  })
})

describe('verifyTurnstile', () => {
  const reply = (body: unknown) => vi.fn<typeof fetch>(() => Promise.resolve(Response.json(body)))

  it('posts the secret, token and IP to siteverify', async () => {
    const fetcher = reply({ success: true })
    expect(await verifyTurnstile({ token: 't', secret: 's', ip: '1.2.3.4', fetcher })).toBe(true)
    const [url, init] = fetcher.mock.calls[0] ?? []
    expect(url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify')
    expect(JSON.parse(init?.body as string)).toEqual({
      secret: 's',
      response: 't',
      remoteip: '1.2.3.4',
    })
  })

  it('fails closed', async () => {
    vi.spyOn(console, 'error').mockReturnValue()
    expect(await verifyTurnstile({ token: 't', secret: undefined })).toBe(false)
    expect(
      await verifyTurnstile({ token: 't', secret: 's', fetcher: reply({ success: false }) }),
    ).toBe(false)
    const offline = vi.fn(() => Promise.reject(new Error('offline')))
    expect(await verifyTurnstile({ token: 't', secret: 's', fetcher: offline })).toBe(false)
  })
})
