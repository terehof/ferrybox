import { Check, Columns2 } from 'lucide-react'

import { Artwork, Avatar, MockFrame, Status, type MockProps } from './MockFrame'

const COMMENTS = [
  {
    pin: 1,
    initials: 'DW',
    name: 'Dana Whitfield',
    time: 'Mon 10:24',
    text: 'Love the photo. Can we try the warmer crop from v2?',
    resolved: true,
  },
  {
    pin: 2,
    initials: 'DW',
    name: 'Dana Whitfield',
    time: 'Mon 10:31',
    text: 'Headline on one line, please – it wraps on my laptop.',
  },
  {
    pin: 3,
    initials: 'JO',
    name: 'Jonah Ortiz',
    time: 'Mon 11:02',
    text: 'Button should say "Shop the set", not "Buy now".',
  },
]

const PINS = [
  { pin: 1, className: 'top-[36%] left-[72%]' },
  { pin: 2, className: 'top-[22%] left-[24%]' },
  { pin: 3, className: 'top-[58%] left-[20%]' },
]

/** Comments pinned to a version, with the thread beside it. */
export function ReviewMock({ eager }: MockProps) {
  return (
    <MockFrame url="clients.northfold.co/lumen/homepage" eager={eager}>
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <p className="truncate font-medium">Homepage design</p>
          <p className="text-[11px] text-fg-muted">Spring launch · due Fri</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="flex rounded-full bg-fg/6 p-0.5 text-[11px]">
            <span className="px-2 py-0.5 text-fg-muted">v2</span>
            <span className="rounded-full bg-surface px-2 py-0.5 font-medium shadow-sm">v3</span>
          </span>
          <span className="hidden items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[11px] text-fg-muted @sm:inline-flex">
            <Columns2 className="size-3" strokeWidth={2} /> Compare
          </span>
        </div>
      </div>
      <div className="grid @lg:grid-cols-[1.4fr_1fr]">
        <div className="bg-fg/4 p-4">
          <div className="relative">
            <Artwork className="shadow-float" />
            {PINS.map(({ pin, className }) => (
              <span
                key={pin}
                className={`absolute grid size-6 place-items-center rounded-full rounded-bl-none text-[11px] font-semibold shadow-float ${className} ${
                  pin === 1 ? 'bg-success text-bg' : 'bg-accent text-bg'
                }`}
              >
                {pin}
              </span>
            ))}
          </div>
        </div>
        <ul className="space-y-3 border-t border-border p-4 @lg:border-t-0 @lg:border-l">
          {COMMENTS.map((comment) => (
            <li key={comment.pin} className="flex gap-2.5">
              <Avatar
                initials={comment.initials}
                tone={comment.initials === 'DW' ? 'seaglass' : 'ink'}
              />
              <div className="min-w-0 space-y-1">
                <p className="text-[11px]">
                  <span className="font-medium">{comment.name}</span>{' '}
                  <span className="text-fg-muted">· {comment.time}</span>
                </p>
                <p
                  className={comment.resolved ? 'text-fg-muted line-through decoration-fg/30' : ''}
                >
                  <span className="mr-1 font-mono text-[11px] text-accent">#{comment.pin}</span>
                  {comment.text}
                </p>
                {comment.resolved && (
                  <Status tone="approved">
                    <Check className="size-3" strokeWidth={2.5} /> Resolved in v3
                  </Status>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </MockFrame>
  )
}
