import { Bell, Check, Eye, FileCheck2, Send } from 'lucide-react'

import { Artwork, Avatar, MockFrame, Status, type MockProps } from './MockFrame'

const HISTORY = [
  { Icon: Send, text: 'Marta shared v3', time: 'Fri 9:05' },
  { Icon: Bell, text: 'Reminder sent to Dana', time: 'Tue 9:00' },
  { Icon: Eye, text: 'Dana opened v3', time: 'Tue 4:02 pm' },
  { Icon: Check, text: 'Dana approved v3', time: 'Tue 4:12 pm', done: true },
]

/** One decision, recorded: the approval card and its audit trail. */
export function ApprovalsMock({ eager }: MockProps) {
  return (
    <MockFrame url="clients.northfold.co/lumen/approvals" eager={eager}>
      <div className="grid gap-4 p-4 @lg:grid-cols-[1fr_1.1fr] @lg:p-5">
        <div className="space-y-3 rounded-[12px] border border-border bg-surface p-3">
          <Artwork />
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-medium">Homepage design · v3</p>
              <p className="text-[11px] text-fg-muted">Approver: Dana Whitfield</p>
            </div>
            <Status tone="approved">
              <Check className="size-3" strokeWidth={2.5} /> Approved
            </Status>
          </div>
          <div className="flex items-center gap-2 rounded-[8px] bg-success/10 p-2.5 text-[12px]">
            <Avatar initials="DW" tone="seaglass" />
            <p>
              <span className="font-medium">Approved by Dana</span>
              <span className="text-fg-muted"> · Tue 4:12 pm</span>
              <span className="block text-[11px] text-fg-muted">
                &ldquo;Ship it. Lovely work.&rdquo;
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-[11px] font-medium tracking-wide text-fg-muted uppercase">History</p>
          <ol className="relative space-y-3 before:absolute before:top-2 before:bottom-2 before:left-[11px] before:w-px before:bg-border">
            {HISTORY.map(({ Icon, text, time, done }) => (
              <li key={text} className="relative flex items-center gap-3">
                <span
                  className={
                    done
                      ? 'grid size-6 shrink-0 place-items-center rounded-full bg-success text-bg'
                      : 'grid size-6 shrink-0 place-items-center rounded-full border border-border bg-bg text-fg-muted'
                  }
                >
                  <Icon className="size-3" strokeWidth={2} />
                </span>
                <span className="min-w-0 flex-1 truncate">{text}</span>
                <span className="shrink-0 text-[11px] text-fg-muted">{time}</span>
              </li>
            ))}
          </ol>
          <div className="mt-auto flex items-center gap-2 rounded-[8px] border border-border bg-surface p-2.5">
            <FileCheck2 className="size-4 text-success" strokeWidth={1.75} />
            <span className="min-w-0 flex-1 truncate">Approval certificate.pdf</span>
            <span className="text-[11px] font-medium text-accent">Download</span>
          </div>
        </div>
      </div>
    </MockFrame>
  )
}
