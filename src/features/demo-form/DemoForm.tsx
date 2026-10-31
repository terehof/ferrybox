'use client'
// Client: the multi-step Book a demo form. All three steps are in one <form> posting to the
// Server Action; with JavaScript only the current step shows (the `js:` variant) and "Continue"
// validates it with the step's slice of the shared schema. Without JavaScript it's one long form.

import { track } from '@vercel/analytics'
import { LoaderCircle } from 'lucide-react'
import Link from 'next/link'
import {
  startTransition,
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
  type SyntheticEvent,
  type SubmitEvent,
  type Ref,
} from 'react'
import { useFormStatus } from 'react-dom'

import { submitDemoRequest } from '@/app/(site)/book-a-demo/actions'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

import { ChoiceGroup, Field, Select, TextArea, TextInput, fieldId } from './fields'
import {
  createDemoRequestSchema,
  createStepSchemas,
  formDataToValues,
  isFreeEmail,
  MESSAGE_MAX,
  PAIN_POINTS,
  PLANS,
  ROLES,
  STEP_COUNT,
  STEP_FIELDS,
  STEP_TITLES,
  TEAM_SIZES,
  TOOLS,
  toFieldErrors,
  type DemoField,
  type FieldErrors,
  type Plan,
} from './schema'
import { MESSAGES, type DemoFormState } from './state'
import { TurnstileWidget } from './TurnstileWidget'

const IDLE: DemoFormState = { status: 'idle' }
const LAST_STEP = STEP_COUNT - 1

const LABELS: Record<DemoField, string> = {
  firstName: 'First name',
  lastName: 'Last name',
  email: 'Work email',
  company: 'Agency name',
  website: 'Website',
  teamSize: 'Team size',
  role: 'Your role',
  tools: 'Tools you use',
  painPoint: 'What slows your projects down the most?',
  message: 'Anything else we should know?',
  plan: 'Plan',
}

const FREE_EMAIL_NOTE =
  "A personal address works for this demo – on a real site we'd ask for your work email."

const SPAM_CHECK_PENDING = 'Please wait a moment for the spam check to finish, then send again.'

function firstStepWithError(errors: FieldErrors) {
  const step = STEP_FIELDS.findIndex((fields) => fields.some((field) => errors[field]))
  return step === -1 ? undefined : step
}

function planName(plan: Plan) {
  return plan.charAt(0).toUpperCase() + plan.slice(1)
}

interface DemoFormProps {
  allowFreeEmail: boolean
  turnstileSiteKey: string
  /** From the CMS; {email} is replaced. */
  successText: string
}

export function DemoForm({ allowFreeEmail, turnstileSiteKey, successText }: DemoFormProps) {
  const [state, formAction] = useActionState(submitDemoRequest, IDLE)
  const schemas = useMemo(() => {
    const full = createDemoRequestSchema({ allowFreeEmail })
    return { full, steps: createStepSchemas(full) }
  }, [allowFreeEmail])

  // A no-JS submission re-renders the page with the action's result, so start from it.
  const echoed = state.status === 'error' ? state : undefined
  const [errors, setErrors] = useState<FieldErrors>(echoed?.fieldErrors ?? {})
  const [summary, setSummary] = useState(echoed?.message)
  const [step, setStep] = useState(firstStepWithError(echoed?.fieldErrors ?? {}) ?? 0)
  const [handledState, setHandledState] = useState(state)
  const [turnstileKey, setTurnstileKey] = useState(0)
  const [freeEmail, setFreeEmail] = useState(false)
  const [messageLength, setMessageLength] = useState(
    typeof echoed?.values.message === 'string' ? echoed.values.message.length : 0,
  )
  const [plan, setPlan] = useState<Plan | undefined>(
    PLANS.find((candidate) => candidate === echoed?.values.plan),
  )

  const summaryRef = useRef<HTMLDivElement>(null)
  const stepHeadings = useRef<(HTMLHeadingElement | null)[]>([])
  const successHeading = useRef<HTMLHeadingElement>(null)
  const startedAt = useRef<HTMLInputElement>(null)
  const pendingFocus = useRef<'summary' | 'step' | null>(null)

  // A new result from the Server Action: show its errors on the step they belong to.
  if (state !== handledState) {
    setHandledState(state)
    if (state.status === 'error') {
      setErrors(state.fieldErrors)
      setSummary(state.message)
      setStep((current) => firstStepWithError(state.fieldErrors) ?? current)
      // Turnstile tokens are single-use, so a failed submit needs a fresh widget.
      setTurnstileKey((key) => key + 1)
    }
  }

  useEffect(() => {
    if (startedAt.current) startedAt.current.value = String(Date.now())
    const fromUrl = new URLSearchParams(window.location.search).get('plan')
    const match = PLANS.find((candidate) => candidate === fromUrl)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL
    if (match) setPlan(match)
  }, [])

  useEffect(() => {
    if (state.status === 'error') summaryRef.current?.focus()
    if (state.status === 'success') {
      successHeading.current?.focus()
      track('demo_request_submitted', { plan: plan ?? 'none' })
    }
    // Only when a new result arrives; `plan` is read for the event, not a trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  // Focus requested by Continue/Back or client validation, after the step has rendered.
  useEffect(() => {
    const target = pendingFocus.current
    pendingFocus.current = null
    if (target === 'summary') summaryRef.current?.focus()
    if (target === 'step') stepHeadings.current[step]?.focus()
  })

  if (state.status === 'success') {
    return <SuccessState ref={successHeading} {...state} text={successText} />
  }

  const showErrors = (fieldErrors: FieldErrors, message: string = MESSAGES.invalid) => {
    setErrors(fieldErrors)
    setSummary(message)
    pendingFocus.current = 'summary'
  }

  const goTo = (next: number) => {
    setErrors({})
    setSummary(undefined)
    setStep(next)
    pendingFocus.current = 'step'
  }

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const values = formDataToValues(formData)

    if (step < LAST_STEP) {
      const result = schemas.steps[step]?.safeParse(values)
      if (result && !result.success) {
        showErrors(toFieldErrors(result.error))
        return
      }
      if (step === 0) setFreeEmail(allowFreeEmail && isFreeEmail(String(values.email)))
      goTo(step + 1)
      return
    }

    const result = schemas.full.safeParse(values)
    if (!result.success) {
      const fieldErrors = toFieldErrors(result.error)
      setStep(firstStepWithError(fieldErrors) ?? step)
      showErrors(fieldErrors)
      return
    }
    if (!formData.get('cf-turnstile-response')) {
      showErrors({}, SPAM_CHECK_PENDING)
      return
    }
    setErrors({})
    setSummary(undefined)
    // Calling the action ourselves (instead of letting React submit the form) keeps the fields:
    // React resets a form after its action runs. useFormStatus still sees the submission.
    startTransition(() => {
      formAction(formData)
    })
  }

  const clearError = (event: SyntheticEvent<HTMLFormElement>) => {
    const name = (event.target as HTMLInputElement).name as DemoField
    if (!errors[name]) return
    const rest = { ...errors, [name]: undefined }
    setErrors(rest)
    // Every listed problem fixed: the summary has nothing left to say.
    if (summary === MESSAGES.invalid && !Object.values(rest).some(Boolean)) setSummary(undefined)
  }

  const values = echoed?.values ?? {}
  const text = (name: DemoField) => (typeof values[name] === 'string' ? values[name] : '')
  const list = (name: DemoField) => [values[name] ?? []].flat()
  const errorEntries = (Object.entries(errors) as [DemoField, string | undefined][]).filter(
    (entry): entry is [DemoField, string] => Boolean(entry[1]),
  )
  const stepClass = (index: number) => cn('space-y-5', index !== step && 'js:hidden')

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      onChange={clearError}
      noValidate
      aria-label="Book a demo"
      className="space-y-8"
    >
      <ol aria-label="Progress" className="hidden gap-2 js:grid js:grid-cols-3">
        {STEP_TITLES.map((title, index) => (
          <li
            key={title}
            aria-current={index === step ? 'step' : undefined}
            className={cn(
              'border-t-2 pt-2 text-small',
              index <= step ? 'border-accent text-fg' : 'border-border text-fg-muted',
            )}
          >
            <span className="sr-only">
              Step {index + 1}
              {index < step && ', done'}:{' '}
            </span>
            {title}
          </li>
        ))}
      </ol>

      {summary && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          aria-labelledby="demo-summary-title"
          className="rounded-card border border-danger p-4 focus-visible:outline-offset-4"
        >
          <p id="demo-summary-title" className="font-medium text-danger">
            {summary}
          </p>
          {errorEntries.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-small">
              {errorEntries.map(([name, message]) => (
                <li key={name}>
                  <a
                    href={`#${fieldId(name)}`}
                    className="underline underline-offset-2"
                    onClick={(event) => {
                      event.preventDefault()
                      document.getElementById(fieldId(name))?.focus()
                    }}
                  >
                    {LABELS[name]}: {message}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {plan && (
        <p>
          <Badge tone="accent">You&apos;re asking about: {planName(plan)}</Badge>
        </p>
      )}

      <fieldset className={stepClass(0)}>
        <StepLegend index={0} headingRef={(node) => void (stepHeadings.current[0] = node)} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="firstName" label={LABELS.firstName} error={errors.firstName}>
            <TextInput
              name="firstName"
              error={errors.firstName}
              autoComplete="given-name"
              maxLength={60}
              defaultValue={text('firstName')}
            />
          </Field>
          <Field name="lastName" label={LABELS.lastName} error={errors.lastName}>
            <TextInput
              name="lastName"
              error={errors.lastName}
              autoComplete="family-name"
              maxLength={60}
              defaultValue={text('lastName')}
            />
          </Field>
        </div>
        <Field name="email" label={LABELS.email} error={errors.email}>
          <TextInput
            name="email"
            type="email"
            error={errors.email}
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            defaultValue={text('email')}
            onBlur={(event) => {
              setFreeEmail(allowFreeEmail && isFreeEmail(event.currentTarget.value))
            }}
          />
          {freeEmail && !errors.email && (
            <p className="mt-1.5 text-small text-fg-muted">{FREE_EMAIL_NOTE}</p>
          )}
        </Field>
      </fieldset>

      <fieldset className={stepClass(1)}>
        <StepLegend index={1} headingRef={(node) => void (stepHeadings.current[1] = node)} />
        <Field name="company" label={LABELS.company} error={errors.company}>
          <TextInput
            name="company"
            error={errors.company}
            autoComplete="organization"
            maxLength={100}
            defaultValue={text('company')}
          />
        </Field>
        <Field name="website" label={LABELS.website} error={errors.website} optional>
          <TextInput
            name="website"
            // Not type="url": a bare domain is fine here (we add https://), but the browser would flag it.
            type="text"
            error={errors.website}
            autoComplete="url"
            inputMode="url"
            spellCheck={false}
            placeholder="youragency.com"
            defaultValue={text('website')}
          />
        </Field>
        <ChoiceGroup
          name="teamSize"
          legend={LABELS.teamSize}
          type="radio"
          layout="cards"
          options={TEAM_SIZES}
          defaultValue={list('teamSize')}
          error={errors.teamSize}
        />
        <Field name="role" label={LABELS.role} error={errors.role}>
          <Select
            name="role"
            error={errors.role}
            options={ROLES}
            placeholder="Choose one"
            defaultValue={text('role')}
          />
        </Field>
      </fieldset>

      <fieldset className={stepClass(2)}>
        <StepLegend index={2} headingRef={(node) => void (stepHeadings.current[2] = node)} />
        <ChoiceGroup
          name="tools"
          legend={LABELS.tools}
          type="checkbox"
          layout="chips"
          options={TOOLS}
          defaultValue={list('tools')}
          error={errors.tools}
          optional
        />
        <ChoiceGroup
          name="painPoint"
          legend={LABELS.painPoint}
          type="radio"
          layout="list"
          options={PAIN_POINTS}
          defaultValue={list('painPoint')}
          error={errors.painPoint}
        />
        <Field name="message" label={LABELS.message} error={errors.message} optional>
          <TextArea
            name="message"
            error={errors.message}
            hintId="demo-message-count"
            rows={4}
            defaultValue={text('message')}
            onChange={(event) => {
              setMessageLength(event.currentTarget.value.length)
            }}
          />
          <p
            id="demo-message-count"
            className={cn(
              'mt-1.5 text-right text-small',
              messageLength > MESSAGE_MAX ? 'text-danger' : 'text-fg-muted',
            )}
          >
            {messageLength} / {MESSAGE_MAX}
            <span className="sr-only"> characters</span>
          </p>
        </Field>
        <input type="hidden" name="plan" value={plan ?? ''} />
        {step === LAST_STEP && <TurnstileWidget key={turnstileKey} siteKey={turnstileSiteKey} />}
      </fieldset>

      {/* Bot traps: a field people never see, and the time the form was opened. */}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor="demo-company-url">Leave this empty</label>
        <input
          id="demo-company-url"
          type="text"
          name="company_url"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <input ref={startedAt} type="hidden" name="startedAt" defaultValue="" />

      <div className="flex flex-wrap items-center gap-3">
        {step > 0 && (
          <Button
            variant="secondary"
            className="hidden js:inline-flex"
            onClick={() => {
              goTo(step - 1)
            }}
          >
            Back
          </Button>
        )}
        {step < LAST_STEP ? (
          <Button type="submit" className="hidden js:inline-flex">
            Continue
          </Button>
        ) : null}
        <SubmitButton className={cn(step < LAST_STEP && 'js:hidden')} />
      </div>
    </form>
  )
}

function StepLegend({
  index,
  headingRef,
}: {
  index: number
  headingRef: (node: HTMLHeadingElement | null) => void
}) {
  return (
    <legend className="mb-5 w-full">
      <h2 ref={headingRef} tabIndex={-1} className="text-h3 focus-visible:outline-offset-4">
        <span className="block font-sans text-small font-normal text-fg-muted">
          Step {index + 1} of {STEP_COUNT}
          <span className="sr-only"> – </span>
        </span>
        {STEP_TITLES[index]}
      </h2>
    </legend>
  )
}

function SubmitButton({ className }: { className?: string | undefined }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending} aria-disabled={pending} className={className}>
      {pending && <LoaderCircle aria-hidden className="size-4 motion-safe:animate-spin" />}
      {pending ? 'Sending…' : 'Book my demo'}
    </Button>
  )
}

const STORY_LINK = "here's how "

function SuccessState({
  ref,
  firstName,
  email,
  text,
}: {
  ref: Ref<HTMLHeadingElement>
  firstName: string
  email: string
  text: string
}) {
  const filled = text.replaceAll('{email}', email)
  // The copy ends with "here's how Northfold cut approvals…" – that part links to the story.
  const at = filled.indexOf(STORY_LINK)
  const [before, linked] =
    at === -1
      ? [filled, '']
      : [filled.slice(0, at + STORY_LINK.length), filled.slice(at + STORY_LINK.length)]
  const label = linked.replace(/\.$/, '')

  return (
    <div className="rounded-card border border-border bg-surface p-6 sm:p-8">
      <h2 ref={ref} tabIndex={-1} className="text-h3 focus-visible:outline-offset-4">
        Thanks, {firstName} – you&apos;re booked in.
      </h2>
      <p className="mt-4 text-fg-muted">
        {before}
        {label && (
          <>
            <Link href="/customers/northfold" className="text-accent underline underline-offset-2">
              {label}
            </Link>
            .
          </>
        )}
      </p>
    </div>
  )
}
