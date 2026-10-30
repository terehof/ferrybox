'use client'
// Client: on phones, pick two plans to compare. Hides the other columns via data attributes
// on the table wrapper; without JS the whole table scrolls sideways instead.

import { useEffect, useId, useRef, useState } from 'react'

export function ComparePicker({ plans }: { plans: string[] }) {
  const [columns, setColumns] = useState<[number, number]>([1, 2])
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    const wrapper = ref.current?.closest<HTMLElement>('[data-compare]')
    if (!wrapper) return
    wrapper.dataset.a = String(columns[0])
    wrapper.dataset.b = String(columns[1])
  }, [columns])

  return (
    <div ref={ref} className="compare-picker mb-4 grid grid-cols-2 gap-3 md:hidden">
      {(['first', 'second'] as const).map((which, slot) => (
        <div key={which}>
          <label htmlFor={`${id}-${which}`} className="sr-only">
            {slot === 0 ? 'First' : 'Second'} plan to compare
          </label>
          <select
            id={`${id}-${which}`}
            value={columns[slot]}
            onChange={(event) => {
              const value = Number(event.target.value)
              setColumns((current) => (slot === 0 ? [value, current[1]] : [current[0], value]))
            }}
            className="h-11 w-full rounded-control border border-border bg-surface px-3 font-medium"
          >
            {plans.map((plan, index) => (
              <option key={plan} value={index}>
                {plan}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  )
}
