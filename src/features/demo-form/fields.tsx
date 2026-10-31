import { Check } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/cn'

import type { DemoField } from './schema'

// Plain form controls for DemoForm. No state: the form reads values from the DOM (FormData),
// so the same markup works without JavaScript.

export const fieldId = (name: DemoField) => `demo-${name}`
export const errorId = (name: DemoField) => `demo-${name}-error`

const control =
  'w-full rounded-control border border-border bg-surface px-3.5 text-fg placeholder:text-fg-muted focus-visible:outline-offset-0 aria-invalid:border-danger'

/** aria wiring shared by every control: invalid state plus the error and hint ids. */
export function describe(name: DemoField, error: string | undefined, hintId?: string) {
  const ids = [error && errorId(name), hintId].filter(Boolean).join(' ')
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': ids || undefined,
  } as const
}

export function FieldError({ name, error }: { name: DemoField; error: string | undefined }) {
  if (!error) return null
  return (
    <p id={errorId(name)} className="mt-1.5 text-small text-danger">
      {error}
    </p>
  )
}

interface FieldProps {
  name: DemoField
  label: string
  error: string | undefined
  optional?: boolean
  children: ReactNode
  className?: string
}

export function Field({ name, label, error, optional, children, className }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={fieldId(name)} className="mb-1.5 block font-medium">
        {label}
        {optional && <span className="font-normal text-fg-muted"> (optional)</span>}
      </label>
      {children}
      <FieldError name={name} error={error} />
    </div>
  )
}

type InputProps = Omit<ComponentProps<'input'>, 'name'> & {
  name: DemoField
  error: string | undefined
}

export function TextInput({ name, error, className, ...props }: InputProps) {
  return (
    <input
      id={fieldId(name)}
      name={name}
      className={cn(control, 'h-11', className)}
      {...describe(name, error)}
      {...props}
    />
  )
}

type SelectProps = Omit<ComponentProps<'select'>, 'name'> & {
  name: DemoField
  error: string | undefined
  options: readonly string[]
  placeholder: string
}

export function Select({ name, error, options, placeholder, className, ...props }: SelectProps) {
  return (
    <select
      id={fieldId(name)}
      name={name}
      className={cn(control, 'h-11 pr-8', className)}
      {...describe(name, error)}
      {...props}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  )
}

type TextAreaProps = Omit<ComponentProps<'textarea'>, 'name'> & {
  name: DemoField
  error: string | undefined
  hintId?: string
}

export function TextArea({ name, error, hintId, className, ...props }: TextAreaProps) {
  return (
    <textarea
      id={fieldId(name)}
      name={name}
      className={cn(control, 'block min-h-28 py-2.5', className)}
      {...describe(name, error, hintId)}
      {...props}
    />
  )
}

interface ChoiceGroupProps {
  name: DemoField
  legend: string
  type: 'radio' | 'checkbox'
  options: readonly string[]
  defaultValue: readonly string[]
  error: string | undefined
  optional?: boolean
  /** Radio cards in a grid, or wrapping chips. */
  layout: 'cards' | 'chips' | 'list'
}

const layouts = {
  cards: 'grid grid-cols-3 gap-2 sm:grid-cols-5',
  chips: 'flex flex-wrap gap-2',
  list: 'grid gap-2',
} as const

/** Radio cards and checkbox chips: real inputs inside labels, styled by their checked state. */
export function ChoiceGroup({
  name,
  legend,
  type,
  options,
  defaultValue,
  error,
  optional,
  layout,
}: ChoiceGroupProps) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-medium">
        {legend}
        {optional && <span className="font-normal text-fg-muted"> (optional)</span>}
      </legend>
      <div className={layouts[layout]}>
        {options.map((option, index) => (
          <label
            key={option}
            className={cn(
              'flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-border bg-surface px-3.5 py-2 transition-colors duration-150 select-none hover:border-fg-muted',
              'has-checked:border-fg has-checked:bg-fg/5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
              error && 'border-danger',
              layout === 'cards' && 'justify-center text-center',
              layout === 'chips' && 'rounded-full py-1.5',
            )}
          >
            <input
              // The first option carries the field id, so the error summary can link to the group.
              id={index === 0 ? fieldId(name) : undefined}
              type={type}
              name={name}
              value={option}
              defaultChecked={defaultValue.includes(option)}
              className="peer sr-only"
              {...describe(name, error)}
            />
            {type === 'checkbox' && (
              <Check
                aria-hidden
                strokeWidth={2.5}
                className="hidden size-4 shrink-0 text-accent peer-checked:block"
              />
            )}
            {type === 'radio' && layout === 'list' && (
              <span
                aria-hidden
                className="size-4 shrink-0 rounded-full border border-fg-muted peer-checked:border-[5px] peer-checked:border-fg"
              />
            )}
            <span>{option}</span>
          </label>
        ))}
      </div>
      <FieldError name={name} error={error} />
    </fieldset>
  )
}
