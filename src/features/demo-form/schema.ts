import { z } from 'zod'

// The Book a demo payload. One schema, split per step with .pick(): the client validates the
// current step with it before moving on, and the Server Action validates the whole payload.
// Bot checks (honeypot, timing, Turnstile) aren't fields of the request, so they live in submit.ts.

export const FREE_EMAIL_DOMAINS = [
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'icloud.com',
  'proton.me',
] as const

export const TEAM_SIZES = ['1-9', '10-24', '25-49', '50-149', '150+'] as const

export const ROLES = [
  'Owner / Founder',
  'Operations',
  'Project / Account management',
  'Design / Creative',
  'Other',
] as const

export const TOOLS = [
  'Slack',
  'Asana',
  'Figma',
  'Google Drive',
  'Dropbox',
  'HubSpot',
  'QuickBooks',
  'Xero',
  'Other',
] as const

export const PAIN_POINTS = [
  'Approvals take too long',
  'Files are everywhere',
  'Clients ask for status updates',
  'Invoices get paid late',
  'Something else',
] as const

/** Pricing CTAs link to /book-a-demo?plan=…; the free plan's "Start free" links here too. */
export const PLANS = ['free', 'studio', 'agency', 'enterprise'] as const
export type Plan = (typeof PLANS)[number]

export const MESSAGE_MAX = 1000

export const FREE_EMAIL_MESSAGE = 'Please use your work email – it helps us prepare the demo.'

export function isFreeEmail(email: string) {
  const domain = email.trim().toLowerCase().split('@').pop() ?? ''
  return (FREE_EMAIL_DOMAINS as readonly string[]).includes(domain)
}

/** Adds https:// to "acme.studio" so people can type a bare domain. */
export function normalizeWebsite(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return ''
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

const text = (label: string, max: number) =>
  z
    .string({ error: `Enter your ${label}` })
    .trim()
    .min(1, `Enter your ${label}`)
    .max(max, `Keep it under ${max} characters`)

const choice = <T extends readonly [string, ...string[]]>(values: T, message: string) =>
  z.enum(values, { error: message })

/** Empty inputs arrive as '' from FormData; optional fields treat them as missing. */
const emptyToUndefined = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value

export interface DemoSchemaOptions {
  /** DEMO_ALLOW_FREE_EMAIL: reviewers use personal addresses, so the demo can let them through. */
  allowFreeEmail: boolean
}

export function createDemoRequestSchema({ allowFreeEmail }: DemoSchemaOptions) {
  return z.object({
    firstName: text('first name', 60),
    lastName: text('last name', 60),
    email: z
      .string({ error: 'Enter your email' })
      .trim()
      .min(1, 'Enter your email')
      .pipe(z.email('Enter a valid email, like you@agency.com'))
      .refine((email) => allowFreeEmail || !isFreeEmail(email), FREE_EMAIL_MESSAGE),
    company: text('agency name', 100),
    website: z.preprocess(
      (value) => (typeof value === 'string' ? normalizeWebsite(value) || undefined : value),
      z
        .url({
          protocol: /^https?$/,
          hostname: z.regexes.domain,
          error: 'Enter a valid web address',
        })
        .max(200, 'Keep it under 200 characters')
        .optional(),
    ),
    teamSize: choice(TEAM_SIZES, 'Choose your team size'),
    role: choice(ROLES, 'Choose your role'),
    tools: z
      .array(choice(TOOLS, 'Choose tools from the list'))
      .max(TOOLS.length)
      .default([])
      .transform((tools) => [...new Set(tools)]),
    painPoint: choice(PAIN_POINTS, 'Choose what slows you down the most'),
    message: z.preprocess(
      emptyToUndefined,
      z.string().trim().max(MESSAGE_MAX, `Keep it under ${MESSAGE_MAX} characters`).optional(),
    ),
    // A hand-edited ?plan= is dropped rather than shown as an error nobody can fix.
    plan: z.preprocess(emptyToUndefined, z.enum(PLANS).optional().catch(undefined)),
  })
}

export type DemoRequestSchema = ReturnType<typeof createDemoRequestSchema>
export type DemoRequest = z.output<DemoRequestSchema>
export type DemoField = keyof DemoRequest

/** Which fields each step owns, in the order they appear. */
export const STEP_FIELDS = [
  ['firstName', 'lastName', 'email'],
  ['company', 'website', 'teamSize', 'role'],
  ['tools', 'painPoint', 'message', 'plan'],
] as const satisfies readonly (readonly DemoField[])[]

export const STEP_TITLES = ['You', 'Your agency', 'Your projects'] as const

export function createStepSchemas(schema: DemoRequestSchema) {
  const pick = (fields: readonly DemoField[]) =>
    schema.pick(Object.fromEntries(fields.map((field) => [field, true])) as Record<DemoField, true>)
  return STEP_FIELDS.map(pick)
}

export type FieldErrors = Partial<Record<DemoField, string>>

/** The first message per field, ready to render under it. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {}
  for (const issue of error.issues) {
    const field = issue.path[0] as DemoField | undefined
    if (field && !errors[field]) errors[field] = issue.message
  }
  return errors
}

export type FormValues = Record<string, string | string[]>

/** FormData → plain object. `tools` is a checkbox group, so it keeps every value. */
export function formDataToValues(formData: FormData): FormValues {
  const values: FormValues = {}
  for (const key of new Set(formData.keys())) {
    if (key.startsWith('$ACTION')) continue
    const all = formData.getAll(key).filter((value): value is string => typeof value === 'string')
    values[key] = key === 'tools' ? all : (all[0] ?? '')
  }
  return values
}

export const STEP_COUNT = STEP_FIELDS.length
