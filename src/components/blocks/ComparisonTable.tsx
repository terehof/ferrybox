import { Check, Minus } from 'lucide-react'
import { Fragment } from 'react'

import { Tooltip } from '@/components/ui/Tooltip'
import { ComparePicker } from '@/features/pricing/ComparePicker'
import { getPricing } from '@/sanity/fetch'
import type { BlockOf, PricingFeature } from '@/sanity/types'

import { BlockSection } from './BlockSection'

function Value({ value }: { value: PricingFeature['values'][number] | undefined }) {
  if (value?.text) return <span>{value.text}</span>
  return value?.included ? (
    <>
      <Check aria-hidden className="mx-auto size-5 text-success" strokeWidth={2.25} />
      <span className="sr-only">Included</span>
    </>
  ) : (
    <>
      <Minus aria-hidden className="mx-auto size-5 text-fg-muted/60" strokeWidth={1.75} />
      <span className="sr-only">Not included</span>
    </>
  )
}

/**
 * Server-rendered. Desktop: sticky header row and first column. Phones: a two-plan
 * picker (client island) hides the other columns; without JS the table scrolls inside
 * its own container so the page never scrolls sideways.
 */
export async function ComparisonTable({ block }: { block: BlockOf<'comparisonTable'> }) {
  const { plans, features } = await getPricing()
  const groups = Map.groupBy(features, (feature) => feature.group)
  const heading = block.heading ?? 'Compare plans'

  return (
    <BlockSection block={block}>
      <h2 className="mb-10 text-h2">{heading}</h2>
      <div data-compare className="compare">
        <ComparePicker plans={plans.map((plan) => plan.name)} />
        <div className="max-md:overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-small md:min-w-0">
            <caption className="sr-only">{heading}</caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  className="left-0 z-10 w-[34%] bg-bg py-4 pr-4 text-left font-medium text-fg-muted max-md:sticky md:sticky md:top-16"
                >
                  Features
                </th>
                {plans.map((plan, index) => (
                  <th
                    key={plan._id}
                    scope="col"
                    data-col={index}
                    className="bg-bg px-3 py-4 text-center text-body font-semibold md:sticky md:top-16"
                  >
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...groups].map(([group, rows]) => (
                <Fragment key={group}>
                  <tr>
                    <th
                      scope="colgroup"
                      colSpan={plans.length + 1}
                      className="sticky left-0 border-b border-border bg-bg pt-10 pb-3 text-left font-semibold text-fg"
                    >
                      {group}
                    </th>
                  </tr>
                  {rows.map((feature) => (
                    <tr key={feature._id} className="border-b border-border">
                      <th
                        scope="row"
                        className="sticky left-0 bg-bg py-3 pr-4 text-left font-normal"
                      >
                        <span className="inline-flex items-center gap-1">
                          {feature.label}
                          {feature.tooltip && (
                            <Tooltip label={`About ${feature.label}`}>{feature.tooltip}</Tooltip>
                          )}
                        </span>
                      </th>
                      {plans.map((plan, index) => (
                        <td key={plan._id} data-col={index} className="px-3 py-3 text-center">
                          <Value value={feature.values.find((value) => value.plan === plan._id)} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </BlockSection>
  )
}
