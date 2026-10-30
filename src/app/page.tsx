import { ThemeToggle } from '@/components/layout/ThemeToggle'

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-page flex-1 flex-col justify-center gap-6 px-6 py-(--section-y)">
      <p className="text-small font-medium text-accent">Client portal for agencies</p>
      <h1 className="text-h1">Get work across.</h1>
      <p className="max-w-prose text-fg-muted">
        Ferrybox gives every client a branded portal to review work, approve deliverables and pay
        invoices – so your projects stop living in email threads.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <a
          href="/book-a-demo"
          className="inline-flex h-11 items-center rounded-control bg-cta px-5 font-medium text-cta-fg transition-colors duration-150 hover:bg-cta-hover"
        >
          Book a demo
        </a>
        <ThemeToggle />
      </div>
    </main>
  )
}
