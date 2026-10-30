import { ref, slug, stat, upload, type SeedDocument } from '../helpers'
import { md } from '../portable-text'

interface Story {
  slug: string
  company: string
  industry: string
  size: string
  location: string
  plan: 'studio' | 'agency' | 'enterprise'
  since: string
  featured?: boolean
  title: string
  headline: [value: string, label: string]
  stats: [value: string, label: string][]
  quote: string
  person: string
  role: string
  avatar: string
  coverAlt: string
  integrations: string[]
  body: string
}

const stories: Story[] = [
  {
    slug: 'northfold',
    company: 'Northfold',
    industry: 'Design studio',
    size: '24 people',
    location: 'Bristol, UK',
    plan: 'agency',
    since: '2024-03-01',
    featured: true,
    title: 'How Northfold cut approval time from 9 days to 3',
    headline: ['3 days', 'average approval, down from 9'],
    stats: [
      ['3 days', 'average approval time'],
      ['70%', 'fewer review emails'],
      ['14 hours', 'a month back for each PM'],
    ],
    quote:
      'We used to spend Fridays chasing sign-offs. Now the portal does the chasing, and Fridays are for design again.',
    person: 'Hannah Pryce',
    role: 'Studio Director',
    avatar: 'hannah-pryce',
    coverAlt: 'Northfold designers discussing photography on a wall screen in their studio',
    integrations: ['figma', 'slack', 'google-drive'],
    body: `
Northfold is a 24-person design studio in Bristol. They work on identities, campaigns and digital products for clients who are, in Hannah Pryce's words, "lovely, busy and very good at not opening attachments".

## The challenge

Before Ferrybox, a typical review at Northfold looked like this. A designer exported a PDF, a project manager wrote an email, the client forwarded it to two colleagues, and the feedback came back in three replies that didn't agree with each other. Then someone asked which version they were looking at.

On average, getting a deliverable approved took nine days. Very little of that was the client thinking about the work. Most of it was waiting: for the email to be opened, for the right person to look, for a reminder to go out.

Project managers carried the cost. Every Friday went on chasing sign-offs so the next week's work could start, and every chase was a slightly awkward email that nobody enjoyed writing.

- Feedback arrived by email, in calls and in comments on shared drives
- Nobody could say for certain which version a client had approved
- Friday afternoons were reserved for chasing

## What they changed

Northfold moved every active client to a Ferrybox portal over two weeks, starting with the three projects that had the longest review queues.

Designers now publish versions straight from Figma. Clients open a link – no account, no password – and comment directly on the frame. Each comment is tied to the version it was made on, so "the one with the blue header" stopped being a sentence anyone had to decode.

The bigger change was making approval a button. Clients approve a version with one click, and Ferrybox records who did it and when. If nobody responds, the portal sends reminders on its own schedule, so project managers no longer have to.

:::tip
Northfold names the approver before a version goes out. One person on the client side owns the decision; everyone else can comment.
:::

Internal updates go to Slack, so the team sees approvals as they happen instead of discovering them in an inbox on Monday.

The team kept the rollout simple. Each client got a short welcome note in the portal explaining how to comment and approve, and the first review in the new process was always a small one, so clients could try it on something low-stakes.

## The results

Within the first quarter, the average approval at Northfold dropped from nine days to three. Review emails fell by 70%, because the conversation moved into the portal and stayed there.

Each project manager got around 14 hours a month back – time that used to go on reminders and status updates.

> We used to spend Fridays chasing sign-offs. Now the portal does the chasing, and Fridays are for design again.

The studio also stopped losing track of what was agreed. When a client asks for a change to something already approved, the record shows what was signed off and when. That conversation is now short and friendly, rather than long and uncomfortable.

Northfold runs every client project through Ferrybox today, and new clients get their portal link in the kickoff email.`,
  },
  {
    slug: 'parcel-and-pine',
    company: 'Parcel & Pine',
    industry: 'Branding agency',
    size: '12 people',
    location: 'Portland, Oregon',
    plan: 'studio',
    since: '2023-09-01',
    featured: true,
    title: 'Parcel & Pine gets paid 16 days sooner',
    headline: ['16 days', 'faster invoice payment'],
    stats: [
      ['16 days', 'faster payment'],
      ['0', 'lost final files since switching'],
      ['1 afternoon', 'to set up'],
    ],
    quote:
      'Clients approve the packaging and pay the invoice on the same screen. It sounds small. It changed our cash flow.',
    person: 'Marcus Bell',
    role: 'Co-founder',
    avatar: 'marcus-bell',
    coverAlt: 'Packaging mock-ups, colour swatches and sketches spread across a wooden desk',
    integrations: ['stripe', 'google-drive', 'figma'],
    body: `
Parcel & Pine is a 12-person branding agency in Portland, Oregon, known for packaging work for food and drink brands. As a small team, they feel every late invoice.

## The challenge

The work itself went well. Getting paid for it didn't. Invoices went out as PDF attachments a few days after a project wrapped, by which point the client's attention had moved on. Payment arrived weeks later, often after two or three reminders.

For a small team, every reminder was also a distraction. Someone had to notice the invoice was late, find the right contact, and write an email that was firm without sounding cross. It was nobody's favourite job, so it was often done late, which made payment later still.

Final files had a similar problem. They were sent as transfer links that expired, so six months later a client would ask for the logo files again, and someone would dig through old folders to find the right version.

- Invoices arrived separately from the work they paid for
- Transfer links expired, so final files had to be re-sent
- Every reminder about money felt awkward to write

## What they changed

Marcus Bell set up Ferrybox in one afternoon. Each client got a portal with their branding project in it: concepts, revisions, the approved finals and, at the end, the invoice.

The invoice now sits next to the work it pays for. A client approves the final packaging and sees the invoice on the same screen, payable by card or bank transfer through Stripe. Reminders go out from the portal on a schedule, in a tone the team chose themselves.

Setting it up meant deciding a few things the team had never written down: when an invoice goes out, how long clients have to pay, and what the reminders should say. Marcus wrote the reminder text himself, in the same friendly voice the agency uses with clients everywhere else. The first reminder thanks the client for approving the work; the second simply points to the invoice.

:::note
Parcel & Pine sends the invoice the same day the final version is approved, while the client is still looking at the work.
:::

Approved files move to the asset library automatically, where they stay for as long as the client needs them. No more expiring links.

Clients needed no training. They opened a link, saw their project and knew what was waiting for them.

## The results

Parcel & Pine now gets paid 16 days sooner on average. For a 12-person agency, that's the difference between a comfortable month and a tight one.

> Clients approve the packaging and pay the invoice on the same screen. It sounds small. It changed our cash flow.

Since switching, the team hasn't lost a single final file. When a client asks for last year's logo pack, the answer is a link to the portal – and usually the client has already found it there.

Marcus's advice to other small agencies is simple: put the invoice where the client is already looking.`,
  },
  {
    slug: 'brightwater-studio',
    company: 'Brightwater Studio',
    industry: 'Video production',
    size: '40 people',
    location: 'Melbourne, Australia',
    plan: 'agency',
    since: '2024-06-01',
    featured: true,
    title: 'Brightwater Studio replaced four tools with one portal for video review',
    headline: ['4 → 1', 'tools for client review and delivery'],
    stats: [
      ['52%', 'fewer revision rounds'],
      ['Every cut', 'gets frame-accurate notes'],
      ['4', 'tools retired'],
    ],
    quote:
      "Timestamped comments ended the 'around the middle, the bit with the dog' feedback forever.",
    person: 'Priya Raman',
    role: 'Head of Post-production',
    avatar: 'priya-raman',
    coverAlt: 'An editor colour-grading a landscape shot across two monitors in a dark edit suite',
    integrations: ['dropbox', 'slack', 'zoom'],
    body: `
Brightwater Studio is a 40-person video production company in Melbourne. They make brand films, campaign spots and a steady stream of social cut-downs for clients across Australia.

## The challenge

Video review is hard to do by email. Clients watched a cut, then wrote notes like "around the middle, the bit with the dog, can it be shorter?" Editors spent time working out which moment a note meant before they could act on it.

Delivery was spread across four tools: one for sharing cuts, one for large file transfer, a shared drive for finals and email for everything in between. Each had its own login and its own idea of which version was current.

Clients felt the cost too. They were asked to create accounts in tools they'd use for one project, and they often watched an older cut by mistake because the newest one was in a different place.

- Feedback on video arrived without timestamps
- Four tools for review and delivery, each with its own login
- Revision rounds multiplied because notes were unclear

## What they changed

Brightwater moved review and delivery into Ferrybox. Clients watch each cut in the portal and comment on a specific frame; comments appear as markers on the timeline, so editors jump straight to the moment in question.

Each cut is a version in a stack, and clients can compare versions side by side. When a cut is approved, the master files are delivered from Dropbox through the portal, without expiring links.

:::tip
Priya Raman's team asks clients for all notes on a cut in one sitting, then closes the round. Frame-accurate comments make that easy to do.
:::

The team gets approvals and new comments in Slack, and call recordings from Zoom are attached to the project timeline so decisions made on calls aren't lost.

The switch happened project by project. New productions started in Ferrybox straight away, and ongoing ones moved over at the start of their next review round, so no client had to change tools in the middle of a cut.

## The results

Brightwater retired four tools and now runs client review and delivery through one portal. Revision rounds dropped by 52%, because notes are specific enough to act on the first time.

> Timestamped comments ended the 'around the middle, the bit with the dog' feedback forever.

Every cut now gets frame-accurate notes, and editors spend their time editing rather than interpreting.

Review rounds also became easier to plan. Because clients leave all their notes on a cut in one sitting, each round has a clear start and end, and the edit schedule holds. Producers can tell a client with confidence when the next cut will arrive, and editors no longer lose an afternoon to a late note that changes the brief. Clients like it too: they have one link for everything to do with their project – every cut, every note and every final file – and it's always up to date.

For Brightwater, the clearest sign it worked is that nobody on the team misses the old tools.`,
  },
  {
    slug: 'okto-digital',
    company: 'Okto Digital',
    industry: 'Web development',
    size: '65 people',
    location: 'Kraków, Poland',
    plan: 'agency',
    since: '2025-01-01',
    title: 'Okto Digital onboards new clients in a day, not a week',
    headline: ['1 day', 'client onboarding, down from 5'],
    stats: [
      ['1 day', 'client onboarding'],
      ['38', 'active portals'],
      ['92%', 'of clients log in without help'],
    ],
    quote:
      "Clients get a link and they're in. Our onboarding call is now about the project, not about passwords.",
    person: 'Tomasz Wiśniewski',
    role: 'Delivery Lead',
    avatar: 'tomasz-wisniewski',
    coverAlt: "Two developers looking at a laptop, with Kraków's rooftops behind them",
    integrations: ['jira', 'github', 'webflow'],
    body: `
Okto Digital is a 65-person web development agency in Kraków. Onboarding a new client used to take five days, most of it spent on accounts and access.

## The challenge

Every new project started with the same admin: inviting client stakeholders to several tools, resetting passwords and explaining where to find things. The first week was about logins, not the website.

Project managers spent much of that week answering the same questions: where to find the staging site, which tool to comment in, and why a login link had expired. Clients arrived at the first review already a little frustrated.

## What they changed

Okto moved client onboarding to Ferrybox. Clients get a magic link – no account, no password – and land in a portal with the project timeline, the staging site and everything waiting on them.

Comments on staging URLs become Jira issues with screenshots attached, and preview deploys from GitHub appear in the portal as versions to review.

Kickoff calls changed as a result. Instead of walking clients through several tools, the team shares one link and spends the time on goals, content and the launch date.

## The results

Onboarding now takes one day instead of five. Okto runs 38 active portals, and 92% of clients log in without asking for help.

Project managers now spend the first week of a project on the project, and clients reach the first review knowing exactly where to look.

> Clients get a link and they're in. Our onboarding call is now about the project, not about passwords.`,
  },
  {
    slug: 'halcyon-collective',
    company: 'Halcyon Collective',
    industry: 'Marketing agency',
    size: '120 people',
    location: 'Austin, Texas',
    plan: 'enterprise',
    since: '2025-04-01',
    title: 'Halcyon Collective rolls out SSO and audit trails to 120 people',
    headline: ['120', 'people on SSO in a week'],
    stats: [
      ['120 seats', 'rolled out in 7 days'],
      ['100%', 'of approvals with an audit trail'],
      ['3 regions', 'on EU/US data residency'],
    ],
    quote:
      "Our enterprise clients' legal teams stopped asking where approvals are recorded. We send them the certificate.",
    person: 'Jordan Ellis',
    role: 'VP Operations',
    avatar: 'jordan-ellis',
    coverAlt: 'An open-plan agency office with teams working at long tables',
    integrations: ['hubspot', 'salesforce', 'microsoft-teams'],
    body: `
Halcyon Collective is a 120-person marketing agency in Austin, Texas. Many of its clients are large companies with legal and procurement teams that ask hard questions.

## The challenge

Enterprise clients wanted to know where approvals were recorded, who had access to their unreleased work and where their data was stored. Answering meant pulling together emails and screenshots for every request.

With 120 people working across many client accounts, keeping access up to date was a job in itself. When someone joined or left, accounts had to be changed by hand in several places, and it was easy to miss one.

## What they changed

Halcyon moved to Ferrybox Enterprise. Staff sign in with SAML SSO, and accounts are added and removed automatically through SCIM. Every approval is recorded with a name and a timestamp, and approval certificates can be exported as PDFs.

Client data is stored in the EU or the US, depending on the client's requirements.

The rollout was planned with Halcyon's IT team. SSO was switched on first, then SCIM provisioning, and teams moved their client projects over one department at a time.

## The results

All 120 seats were rolled out in seven days. Every approval now has an audit trail, and clients across three regions use EU or US data residency.

When a client's legal or procurement team asks how approvals are recorded, the answer is now a document, not a search through old emails.

> Our enterprise clients' legal teams stopped asking where approvals are recorded. We send them the certificate.`,
  },
  {
    slug: 'tandem-works',
    company: 'Tandem Works',
    industry: 'Product consultancy',
    size: '30 people',
    location: 'Barcelona, Spain',
    plan: 'studio',
    since: '2025-08-01',
    title: 'Tandem Works keeps product decisions in one place',
    headline: ['2x', 'faster design sign-off'],
    stats: [
      ['2x', 'faster sign-off'],
      ['1', 'source of truth for decisions'],
      ['0', 'status meetings on Fridays'],
    ],
    quote:
      'Every decision has a timestamp and a name. When a stakeholder changes their mind, we can show them when they agreed.',
    person: 'Laia Puig',
    role: 'Design Director',
    avatar: 'laia-puig',
    coverAlt: 'Two designers reviewing sticky notes on a wall, with Barcelona outside the window',
    integrations: ['figma', 'notion', 'asana'],
    body: `
Tandem Works is a 30-person product consultancy in Barcelona. They design and validate digital products with client teams that often include several stakeholders with different opinions.

## The challenge

Product decisions were spread across calls, chat threads and documents. When a stakeholder changed their mind weeks later, there was no clear record of what had been agreed, and Friday status meetings existed mostly to rebuild that record.

The team felt it most at the end of a project, when a decision made early on was questioned and nobody could say exactly when it had been agreed, or by whom.

## What they changed

Tandem Works now shares every design for sign-off in a Ferrybox portal. Each approval is recorded with a name and a timestamp, and comments stay attached to the version they were made on.

Frames come straight from Figma, and portal status is embedded in the team's Notion project pages.

Every stakeholder on the client side is invited to the portal, but each design names one approver. Others can comment; one person decides. That simple rule did as much for speed as the tool itself.

It took one project to get used to.

## The results

Design sign-off is twice as fast, decisions live in one place, and the Friday status meeting is gone.

When a stakeholder revisits an old decision, the team can show what was approved and when, and the conversation moves on quickly.

> Every decision has a timestamp and a name. When a stakeholder changes their mind, we can show them when they agreed.`,
  },
]

export const storyDocs: SeedDocument[] = stories.map((story) => ({
  _id: `customer-${story.slug}`,
  _type: 'customerStory',
  title: story.title,
  slug: slug(story.slug),
  coverImage: upload(`brand/images/customers/${story.slug}-cover.jpg`, { alt: story.coverAlt }),
  body: md(story.body),
  quote: {
    text: story.quote,
    personName: story.person,
    personRole: story.role,
    personAvatar: upload(`brand/images/customers/avatars/${story.avatar}.jpg`, {
      alt: story.person,
    }),
  },
  featured: story.featured ?? false,
  companyName: story.company,
  logo: upload(`brand/images/customers/${story.slug}.svg`, { type: 'image' }),
  industry: story.industry,
  teamSize: story.size,
  location: story.location,
  plan: ref(`plan-${story.plan}`),
  customerSince: story.since,
  integrationsUsed: story.integrations.map((integration) => ref(`integration-${integration}`)),
  headlineStat: stat(...story.headline),
  stats: story.stats.map(([value, label]) => stat(value, label)),
}))

export const testimonialDocs: SeedDocument[] = stories.map((story) => ({
  _id: `testimonial-${story.slug}`,
  _type: 'testimonial',
  quote: story.quote,
  personName: story.person,
  personRole: story.role,
  company: ref(`customer-${story.slug}`),
  avatar: upload(`brand/images/customers/avatars/${story.avatar}.jpg`, { alt: story.person }),
}))
