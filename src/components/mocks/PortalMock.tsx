import { Check, FileText, Folder, LayoutGrid, MessageSquare, Receipt } from 'lucide-react'

import { AgencyMark, Artwork, Avatar, MockFrame, Status, type MockProps } from './MockFrame'

const NAV = [
  { label: 'Overview', Icon: LayoutGrid, active: true },
  { label: 'Deliverables', Icon: FileText, count: 3 },
  { label: 'Files', Icon: Folder },
  { label: 'Invoices', Icon: Receipt, count: 1 },
]

const MILESTONES = [
  { label: 'Brief', done: true },
  { label: 'Concepts', done: true },
  { label: 'Design', current: true },
  { label: 'Build' },
  { label: 'Launch' },
]

/** The client's view of a project: the hero mock. Its pin, comment and approval loop (see globals.css). */
export function PortalMock({ eager }: MockProps) {
  return (
    <MockFrame url="clients.northfold.co/lumen/spring-launch" eager={eager}>
      <div className="grid @lg:grid-cols-[150px_1fr]">
        <aside className="hidden border-r border-border bg-surface p-4 @lg:block">
          <AgencyMark />
          <p className="mt-5 mb-2 text-[11px] text-fg-muted">Lumen Skincare</p>
          <ul className="space-y-0.5">
            {NAV.map(({ label, Icon, active, count }) => (
              <li
                key={label}
                className={
                  active
                    ? 'flex items-center gap-2 rounded-[6px] bg-fg/6 px-2 py-1.5 font-medium'
                    : 'flex items-center gap-2 px-2 py-1.5 text-fg-muted'
                }
              >
                <Icon className="size-3.5 shrink-0" strokeWidth={1.75} />
                {label}
                {count && <span className="ml-auto text-[11px] text-fg-muted">{count}</span>}
              </li>
            ))}
          </ul>
        </aside>

        <div className="min-w-0 space-y-4 p-4 @lg:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] text-fg-muted">Project</p>
              <p className="font-display text-[17px] font-semibold tracking-tight">Spring launch</p>
            </div>
            <Status tone="changes" className="mt-1">
              2 waiting on you
            </Status>
          </div>

          <ol className="flex items-center gap-1.5">
            {MILESTONES.map(({ label, done, current }) => (
              <li key={label} className="flex-1">
                <span
                  className={
                    done
                      ? 'block h-1 rounded-full bg-success'
                      : current
                        ? 'block h-1 rounded-full bg-accent'
                        : 'block h-1 rounded-full bg-fg/10'
                  }
                />
                <span
                  className={
                    current
                      ? 'mt-1.5 block text-[10px] font-medium text-fg'
                      : 'mt-1.5 block text-[10px] text-fg-muted'
                  }
                >
                  {label}
                </span>
              </li>
            ))}
          </ol>

          <div className="grid gap-3 @3xl:grid-cols-[1.25fr_1fr]">
            <div className="relative rounded-[12px] border border-border bg-surface p-2">
              <Artwork />
              <span className="mock-pin absolute top-[27%] left-[40%] grid size-6 place-items-center rounded-full rounded-bl-none bg-accent text-[11px] font-semibold text-bg shadow-float">
                3
              </span>
              <div className="mock-comment absolute right-2 bottom-12 left-[18%] flex gap-2 rounded-[10px] border border-border bg-bg p-2.5 shadow-float">
                <Avatar initials="DW" tone="seaglass" />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium">
                    Dana Whitfield <span className="font-normal text-fg-muted">· just now</span>
                  </p>
                  <p className="text-[12px]">Can the headline sit on one line?</p>
                </div>
              </div>
              <div className="flex items-center justify-between px-1 pt-2">
                <span className="font-medium">Homepage · v3</span>
                <span className="relative inline-grid">
                  <Status tone="review" className="mock-status-before col-start-1 row-start-1">
                    In review
                  </Status>
                  <Status tone="approved" className="mock-status-after col-start-1 row-start-1">
                    <Check className="mock-check size-3" strokeWidth={2.5} />
                    Approved
                  </Status>
                </span>
              </div>
            </div>

            <ul className="divide-y divide-border rounded-[12px] border border-border bg-surface">
              <Deliverable name="Product page" version="v2">
                <Status tone="review">
                  <MessageSquare className="size-3" strokeWidth={2} /> 2
                </Status>
              </Deliverable>
              <Deliverable name="Email header" version="v1">
                <Status tone="changes">Changes</Status>
              </Deliverable>
              <Deliverable name="Brand guidelines" version="v4">
                <Status tone="approved">
                  <Check className="size-3" strokeWidth={2.5} /> Approved
                </Status>
              </Deliverable>
              <li className="flex items-center gap-2 p-3 text-[11px] text-fg-muted">
                <Avatar initials="MK" tone="signal" className="size-5 text-[9px]" />
                Marta from Northfold shared v2 · 2h
              </li>
            </ul>
          </div>
        </div>
      </div>
    </MockFrame>
  )
}

function Deliverable({
  name,
  version,
  children,
}: {
  name: string
  version: string
  children: React.ReactNode
}) {
  return (
    <li className="flex items-center justify-between gap-2 p-3">
      <span className="min-w-0 truncate">
        {name} <span className="text-fg-muted">· {version}</span>
      </span>
      {children}
    </li>
  )
}
