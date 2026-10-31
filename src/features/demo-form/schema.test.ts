import { describe, expect, it } from 'vitest'

import {
  createDemoRequestSchema,
  createStepSchemas,
  FREE_EMAIL_MESSAGE,
  formDataToValues,
  isFreeEmail,
  MESSAGE_MAX,
  normalizeWebsite,
  STEP_FIELDS,
  toFieldErrors,
} from './schema'

const strict = createDemoRequestSchema({ allowFreeEmail: false })
const lenient = createDemoRequestSchema({ allowFreeEmail: true })

const valid = {
  firstName: '  Maya ',
  lastName: 'Lindqvist',
  email: 'maya@northfold.studio',
  company: 'Northfold',
  website: 'northfold.studio',
  teamSize: '10-24',
  role: 'Operations',
  tools: ['Slack', 'Figma'],
  painPoint: 'Approvals take too long',
  message: 'We run 30 projects at once.',
  plan: 'enterprise',
}

function errorsFor(input: Record<string, unknown>, schema = strict) {
  const result = schema.safeParse(input)
  return result.success ? {} : toFieldErrors(result.error)
}

describe('demoRequestSchema', () => {
  it('accepts a valid payload and normalizes it', () => {
    expect(strict.parse(valid)).toEqual({
      ...valid,
      firstName: 'Maya',
      website: 'https://northfold.studio',
    })
  })

  it('accepts a payload with only the required fields', () => {
    const input = { ...valid, website: '', tools: undefined, message: '  ', plan: '' }
    expect(strict.parse(input)).toEqual({
      ...valid,
      firstName: 'Maya',
      website: undefined,
      tools: [],
      message: undefined,
      plan: undefined,
    })
  })

  it.each([
    ['firstName', '', 'Enter your first name'],
    ['firstName', '   ', 'Enter your first name'],
    ['firstName', 'x'.repeat(61), 'Keep it under 60 characters'],
    ['lastName', '', 'Enter your last name'],
    ['lastName', 'x'.repeat(61), 'Keep it under 60 characters'],
    ['email', '', 'Enter your email'],
    ['email', 'maya@', 'Enter a valid email, like you@agency.com'],
    ['email', 'maya northfold.studio', 'Enter a valid email, like you@agency.com'],
    ['company', '', 'Enter your agency name'],
    ['company', 'x'.repeat(101), 'Keep it under 100 characters'],
    ['website', 'not a site', 'Enter a valid web address'],
    ['website', 'ftp://northfold.studio', 'Enter a valid web address'],
    ['teamSize', '', 'Choose your team size'],
    ['teamSize', '1000', 'Choose your team size'],
    ['role', undefined, 'Choose your role'],
    ['role', 'CEO', 'Choose your role'],
    ['tools', ['Slack', 'Trello'], 'Choose tools from the list'],
    ['painPoint', undefined, 'Choose what slows you down the most'],
    ['message', 'x'.repeat(MESSAGE_MAX + 1), `Keep it under ${MESSAGE_MAX} characters`],
  ])('rejects %s = %j', (field, value, message) => {
    expect(errorsFor({ ...valid, [field]: value })).toEqual({ [field]: message })
  })

  it('accepts a message of exactly the limit', () => {
    expect(errorsFor({ ...valid, message: 'x'.repeat(MESSAGE_MAX) })).toEqual({})
  })

  it('drops an unknown plan instead of failing', () => {
    expect(strict.parse({ ...valid, plan: 'platinum' }).plan).toBeUndefined()
  })

  it('removes duplicate tools', () => {
    expect(strict.parse({ ...valid, tools: ['Slack', 'Slack'] }).tools).toEqual(['Slack'])
  })

  it('lists every field missing from an empty submission', () => {
    expect(Object.keys(errorsFor({})).sort()).toEqual(
      ['company', 'email', 'firstName', 'lastName', 'painPoint', 'role', 'teamSize'].sort(),
    )
  })
})

describe('free email rule', () => {
  it.each(['maya@gmail.com', 'maya@Proton.me', 'maya@icloud.com '])(
    'rejects %s when free email is off',
    (email) => {
      expect(errorsFor({ ...valid, email })).toEqual({ email: FREE_EMAIL_MESSAGE })
    },
  )

  it('allows free email when DEMO_ALLOW_FREE_EMAIL is on', () => {
    expect(errorsFor({ ...valid, email: 'maya@gmail.com' }, lenient)).toEqual({})
  })

  it('still requires a valid email when free email is on', () => {
    expect(errorsFor({ ...valid, email: 'gmail.com' }, lenient)).toHaveProperty('email')
  })

  it('only matches the whole domain', () => {
    expect(isFreeEmail('maya@notgmail.com')).toBe(false)
    expect(isFreeEmail('maya@mail.gmail.com.agency')).toBe(false)
    expect(isFreeEmail('MAYA@GMAIL.COM')).toBe(true)
  })
})

describe('step schemas', () => {
  const steps = createStepSchemas(strict)

  it('validate only the fields of their step', () => {
    const result = steps[0]?.safeParse({ firstName: 'Maya', lastName: '', email: 'x' })
    expect(result?.error && Object.keys(toFieldErrors(result.error))).toEqual(['lastName', 'email'])
  })

  it('cover every field of the full schema exactly once', () => {
    expect(STEP_FIELDS.flat().sort()).toEqual(Object.keys(strict.shape).sort())
  })

  it('pass a valid payload step by step', () => {
    for (const step of steps) expect(step.safeParse(valid).success).toBe(true)
  })
})

describe('normalizeWebsite', () => {
  it.each([
    ['northfold.studio', 'https://northfold.studio'],
    ['  https://northfold.studio ', 'https://northfold.studio'],
    ['HTTP://northfold.studio', 'HTTP://northfold.studio'],
    ['', ''],
  ])('%j → %j', (input, output) => {
    expect(normalizeWebsite(input)).toBe(output)
  })
})

describe('formDataToValues', () => {
  it('keeps every tool and the first value of other fields', () => {
    const data = new FormData()
    data.append('firstName', 'Maya')
    data.append('tools', 'Slack')
    data.append('tools', 'Figma')
    data.append('$ACTION_ID_abc', '')
    expect(formDataToValues(data)).toEqual({ firstName: 'Maya', tools: ['Slack', 'Figma'] })
  })
})
