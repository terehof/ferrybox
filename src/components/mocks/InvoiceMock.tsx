import { Building2, Check, CreditCard, RefreshCw } from 'lucide-react'

import { AgencyMark, MockFrame, Status, type MockProps } from './MockFrame'

const LINES = [
  { item: 'Homepage design', detail: 'Approved Tue 4:12 pm', amount: '$4,800.00' },
  { item: 'Product page templates', detail: '2 templates', amount: '$2,900.00' },
  { item: 'Extra review round', detail: 'Change request #4', amount: '$700.00' },
]

/** The invoice next to the work it pays for, with payment and accounting sync. */
export function InvoiceMock({ eager }: MockProps) {
  return (
    <MockFrame url="clients.northfold.co/lumen/invoices/0142" eager={eager}>
      <div className="space-y-4 p-4 @lg:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <AgencyMark />
            <p className="mt-2 text-[11px] text-fg-muted">Invoice INV-0142 · Spring launch</p>
          </div>
          <Status tone="paid">
            <Check className="size-3" strokeWidth={2.5} /> Paid Wed
          </Status>
        </div>

        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border text-[11px] text-fg-muted">
              <th className="pb-2 font-normal">Item</th>
              <th className="pb-2 text-right font-normal">Amount</th>
            </tr>
          </thead>
          <tbody>
            {LINES.map((line) => (
              <tr key={line.item} className="border-b border-border">
                <td className="py-2.5">
                  {line.item}
                  <span className="block text-[11px] text-fg-muted">{line.detail}</span>
                </td>
                <td className="py-2.5 text-right tabular-nums">{line.amount}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="pt-3 font-medium">Total</td>
              <td className="pt-3 text-right font-display text-[18px] font-semibold tabular-nums">
                $8,400.00
              </td>
            </tr>
          </tfoot>
        </table>

        <div className="grid gap-2 @sm:grid-cols-2">
          <span className="flex items-center justify-center gap-2 rounded-[8px] bg-cta px-3 py-2 font-medium text-cta-fg">
            <CreditCard className="size-4" strokeWidth={1.75} /> Pay by card
          </span>
          <span className="flex items-center justify-center gap-2 rounded-[8px] border border-border bg-surface px-3 py-2 font-medium">
            <Building2 className="size-4" strokeWidth={1.75} /> Bank transfer
          </span>
        </div>

        <p className="flex items-center gap-2 text-[11px] text-fg-muted">
          <RefreshCw className="size-3 text-success" strokeWidth={2} />
          Payment synced to Xero · 4 minutes after it cleared
        </p>
      </div>
    </MockFrame>
  )
}
