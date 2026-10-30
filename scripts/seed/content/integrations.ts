import * as simpleIcons from 'simple-icons'

import { ref, slug, uploadSvg, type SeedDocument } from '../helpers'
import { md } from '../portable-text'

const categories = [
  ['communication', 'Communication'],
  ['design', 'Design'],
  ['project-management', 'Project management'],
  ['files', 'Files'],
  ['billing', 'Billing'],
  ['crm', 'CRM'],
  ['websites', 'Websites'],
  ['automation', 'Automation'],
] as const

type Category = (typeof categories)[number][0]
type Plan = 'studio' | 'agency' | 'enterprise'

interface Integration {
  slug: string
  name: string
  category: Category
  short: string
  setup?: 'native' | 'zapier' | 'api'
  plan: Plan
  featured?: boolean
  status?: 'beta' | 'comingSoon'
  /** Simple Icons slug; omitted for brands Simple Icons no longer ships. */
  icon?: string
  /** Brand colour for brands without a Simple Icons entry. */
  color?: string
  overview: string
  capabilities: string[]
  steps: string[]
}

const integrations: Integration[] = [
  {
    slug: 'slack',
    name: 'Slack',
    category: 'communication',
    short:
      'Get approvals, comments and payments as Slack messages – and approve right from the thread.',
    plan: 'studio',
    featured: true,
    color: '#4A154B',
    overview: `
Your team already lives in Slack, so that's where portal activity should show up. Each client project posts to the channel you pick: new comments, approvals, versions waiting too long and paid invoices.

Internal reviewers can approve a version right from the message. The approval lands in the portal with their name and the time, exactly as if they'd clicked the button there.`,
    capabilities: [
      'Post comments, approvals and payments to a channel per project',
      'Approve or request changes from the Slack message',
      'Daily digest of everything waiting on a client',
      'Mention teammates in portal comments and notify them in Slack',
    ],
    steps: [
      'Open Settings → Integrations → Slack and click Connect',
      'Pick a default channel, then override it per project if you need to',
      'Choose which events to post: comments, approvals, payments or all three',
    ],
  },
  {
    slug: 'microsoft-teams',
    name: 'Microsoft Teams',
    category: 'communication',
    short: 'Post portal activity to the Teams channel for each client project.',
    plan: 'studio',
    featured: true,
    color: '#6264A7',
    overview: `
For agencies that run on Microsoft 365, Ferrybox posts portal activity to Teams channels as adaptive cards. Each card links straight to the version or invoice it's about.

Map one channel per client or one per project – whichever matches how your team already talks.`,
    capabilities: [
      'Adaptive cards for comments, approvals and invoices',
      'One channel per client or per project',
      "Quiet hours so cards don't land at 2 am",
    ],
    steps: [
      'Install the Ferrybox app from the Teams app store',
      'Sign in with your Ferrybox workspace',
      'Map clients or projects to channels in Settings → Integrations',
    ],
  },
  {
    slug: 'gmail',
    name: 'Gmail',
    category: 'communication',
    short: 'Turn a client email into a portal comment with one click from the Gmail sidebar.',
    plan: 'studio',
    icon: 'gmail',
    overview: `
Some clients will always reply by email. The Gmail add-on lets you move that email into the right portal as a comment, attached to the version it's about, so the feedback isn't lost in your inbox.

Attachments come along too and show up as files in the project.`,
    capabilities: [
      'Move an email into a portal as a comment',
      'Attach it to a specific version',
      'Bring attachments into the project files',
    ],
    steps: [
      'Install the Ferrybox add-on from Google Workspace Marketplace',
      'Open a client email and click the Ferrybox icon in the sidebar',
      'Pick the portal and version, then click Add as comment',
    ],
  },
  {
    slug: 'zoom',
    name: 'Zoom',
    category: 'communication',
    short: 'Attach call recordings to the project timeline and share the summary with the client.',
    plan: 'agency',
    icon: 'zoom',
    overview: `
Review calls produce decisions, and decisions belong next to the work. Ferrybox picks up cloud recordings from Zoom meetings linked to a project and adds them to the timeline.

You choose whether the client sees the recording, the written summary or neither.`,
    capabilities: [
      'Add cloud recordings to the project timeline',
      'Share the meeting summary with the client',
      'Link a recording to the version discussed',
    ],
    steps: [
      'Connect Zoom in Settings → Integrations',
      'Add the Zoom meeting link to a project',
      'Recordings appear on the timeline after the call ends',
    ],
  },
  {
    slug: 'figma',
    name: 'Figma',
    category: 'design',
    short: 'Share frames for review and keep them in sync – comments flow back into Figma.',
    plan: 'studio',
    featured: true,
    icon: 'figma',
    overview: `
Pick frames in Figma and send them to a portal as a new version. When you change the design, Ferrybox picks up the update and asks whether to publish it as the next version.

Client comments sync back to the frame in Figma, so designers can reply without switching tabs.`,
    capabilities: [
      'Send frames to a portal as a version',
      'Publish updates as new versions when the design changes',
      'Two-way comment sync between Ferrybox and Figma',
      'Export approved frames to the asset library',
    ],
    steps: [
      'Install the Ferrybox plugin from the Figma Community',
      'Select frames and choose Share to portal',
      'Turn on comment sync in the plugin settings',
    ],
  },
  {
    slug: 'adobe-creative-cloud',
    name: 'Adobe Creative Cloud',
    category: 'design',
    short: 'Publish versions from Photoshop, Illustrator and InDesign straight to a portal.',
    plan: 'agency',
    featured: true,
    color: '#DA1F26',
    overview: `
The Ferrybox panel for Photoshop, Illustrator and InDesign publishes the open document to a portal as a new version – no export, no upload, no wrong file.

Client comments show up in the panel, pinned to the same spot on the artboard.`,
    capabilities: [
      'Publish from Photoshop, Illustrator and InDesign',
      'See client comments in the panel',
      'Version numbers set automatically',
      'Multi-page InDesign documents as one version',
    ],
    steps: [
      'Install the Ferrybox panel from Adobe Exchange',
      'Sign in and pick a portal',
      'Click Publish version from the panel',
    ],
  },
  {
    slug: 'canva',
    name: 'Canva',
    category: 'design',
    short: 'Send Canva designs for client review without exporting a single PNG.',
    plan: 'studio',
    color: '#00C4CC',
    overview: `
Social and campaign assets made in Canva go to review straight from the editor. Ferrybox keeps each page as part of the same version, so a 12-slide carousel is one approval, not twelve.

When the client approves, the final files are exported at full resolution to the asset library.`,
    capabilities: [
      'Send designs for review from the Canva editor',
      'Multi-page designs as a single version',
      'Full-resolution export on approval',
    ],
    steps: [
      "Open the Ferrybox app from Canva's Apps panel",
      'Connect your workspace',
      'Choose Send for review and pick the portal',
    ],
  },
  {
    slug: 'asana',
    name: 'Asana',
    category: 'project-management',
    short: "Create Asana tasks from client comments and close the loop when they're resolved.",
    plan: 'studio',
    featured: true,
    icon: 'asana',
    overview: `
Turn a client comment into an Asana task with the screenshot and version attached. When the task is completed, the comment is marked resolved in the portal and the client sees it.

Approvals can move tasks between sections, so your board reflects what the client actually signed off.`,
    capabilities: [
      'Create tasks from client comments',
      'Resolve comments when tasks are completed',
      'Move tasks between sections on approval',
      'Link projects one to one',
    ],
    steps: [
      'Connect Asana in Settings → Integrations',
      'Link each Ferrybox project to an Asana project',
      'Use Create task on any comment',
    ],
  },
  {
    slug: 'clickup',
    name: 'ClickUp',
    category: 'project-management',
    short: 'Sync deliverables and due dates between ClickUp and the client portal.',
    plan: 'studio',
    icon: 'clickup',
    overview: `
Deliverables in a ClickUp list become deliverables in the portal, with the same due dates. Change a date in ClickUp and the client's timeline updates.

Approvals set the task status you choose, so nothing sits in Review after the client has said yes.`,
    capabilities: [
      'Two-way sync of deliverables and due dates',
      'Set task status on approval',
      'Show the client only the tasks you mark as client-facing',
    ],
    steps: [
      'Connect ClickUp and choose a workspace',
      'Map a list to a Ferrybox project',
      'Pick the status to set when a client approves',
    ],
  },
  {
    slug: 'monday',
    name: 'Monday.com',
    category: 'project-management',
    short: 'Update board status automatically when a client approves.',
    plan: 'studio',
    color: '#FF3D57',
    overview: `
Connect a board and map its status column to Ferrybox events. When a client approves, the item moves to Approved; when they request changes, it moves back to In progress.

Updates on the item link to the version in the portal.`,
    capabilities: [
      'Map approvals and change requests to status values',
      'Post updates with a link to the version',
      'Works with any board that has a status column',
    ],
    steps: [
      'Add the Ferrybox app from the monday.com marketplace',
      'Choose a board and its status column',
      'Map Ferrybox events to status labels',
    ],
  },
  {
    slug: 'trello',
    name: 'Trello',
    category: 'project-management',
    short: 'Move cards when deliverables are approved or need changes.',
    setup: 'zapier',
    plan: 'studio',
    icon: 'trello',
    overview: `
Trello works through Zapier with a ready-made template. Approvals move a card to the list you choose, and change requests add a checklist item with the client's comment.

It takes about five minutes to set up and needs a Zapier account.`,
    capabilities: [
      'Move cards on approval',
      'Add change requests as checklist items',
      'Attach the version link to the card',
    ],
    steps: [
      'Open the Ferrybox + Trello template in Zapier',
      'Connect both accounts and pick the board',
      'Turn the Zap on',
    ],
  },
  {
    slug: 'notion',
    name: 'Notion',
    category: 'project-management',
    short: 'Embed live portal status in your Notion project pages.',
    plan: 'studio',
    status: 'beta',
    icon: 'notion',
    overview: `
Paste a portal link into a Notion page and it unfurls into a live status block: versions waiting, latest approvals and open comments.

This integration is in beta. It's read-only for now – changes still happen in the portal.`,
    capabilities: [
      'Live status embed for any portal',
      'Shows versions waiting and the latest approvals',
      'Updates without refreshing the page',
    ],
    steps: [
      'Connect Notion in Settings → Integrations',
      'Paste a portal link into a Notion page and choose Embed',
    ],
  },
  {
    slug: 'jira',
    name: 'Jira',
    category: 'project-management',
    short: 'Turn client feedback on live URLs into Jira issues with screenshots attached.',
    plan: 'agency',
    icon: 'jira',
    overview: `
For web projects, client comments on staging URLs become Jira issues with a screenshot, the browser, the viewport size and the URL attached. Developers get a bug report they can act on.

When the issue moves to Done, the comment is resolved and the client gets a note to check it.`,
    capabilities: [
      'Create issues from comments on live URLs',
      'Attach screenshot, browser and viewport',
      'Resolve comments when issues are done',
      'Map projects and issue types',
    ],
    steps: [
      'Connect Jira Cloud as an admin',
      'Map each Ferrybox project to a Jira project and issue type',
      'Choose which statuses count as done',
    ],
  },
  {
    slug: 'google-drive',
    name: 'Google Drive',
    category: 'files',
    short: 'Sync a Drive folder to a portal – new files show up as versions for review.',
    plan: 'studio',
    featured: true,
    icon: 'googledrive',
    overview: `
Link a Drive folder to a portal and keep working where you are. New files appear in the portal as versions for review; files with the same name stack as v2, v3 and so on.

Approved files can be copied back to a Final folder in Drive, so your archive stays tidy too.`,
    capabilities: [
      'Sync a folder to a portal',
      'Stack same-name files as versions',
      'Copy approved files to a Final folder',
      'Respect Drive sharing – nothing becomes public',
    ],
    steps: [
      'Connect Google Drive in Settings → Integrations',
      'Pick a folder for each portal',
      'Optionally choose a Final folder for approved files',
    ],
  },
  {
    slug: 'dropbox',
    name: 'Dropbox',
    category: 'files',
    short: 'Deliver approved files from Dropbox without expiring links.',
    plan: 'studio',
    featured: true,
    icon: 'dropbox',
    overview: `
Keep large source files in Dropbox and deliver them through the portal. Clients download from Ferrybox; the files never leave your Dropbox and the links never expire.

Folders sync both ways, so an updated file in Dropbox becomes a new version for review.`,
    capabilities: [
      'Deliver files without expiring links',
      'Two-way folder sync',
      'Files over 50 GB stay in Dropbox',
    ],
    steps: [
      'Connect Dropbox in Settings → Integrations',
      'Link a folder to each portal',
      'Choose sync direction: one way or both',
    ],
  },
  {
    slug: 'box',
    name: 'Box',
    category: 'files',
    short: 'Keep Box as the source of truth and use Ferrybox for review and delivery.',
    plan: 'agency',
    icon: 'box',
    overview: `
For agencies with Box as their file system of record, Ferrybox reads from Box folders and never stores a second copy. Clients review and download through the portal.

Box retention and access policies still apply to every file.`,
    capabilities: [
      'Review and deliver files stored in Box',
      'No second copy of your files',
      'Box retention policies stay in force',
    ],
    steps: [
      'A Box admin approves the Ferrybox app',
      'Connect Box in Settings → Integrations',
      'Link folders to portals',
    ],
  },
  {
    slug: 'stripe',
    name: 'Stripe',
    category: 'billing',
    short: 'Send invoices from the portal and get paid by card or bank transfer.',
    plan: 'studio',
    featured: true,
    icon: 'stripe',
    overview: `
Create an invoice next to the work it pays for. Clients pay by card or bank transfer in the portal, and Stripe sends the money to your account as usual.

Ferrybox sends polite reminders before and after the due date, and stops the moment the invoice is paid.`,
    capabilities: [
      'Invoices in the portal, next to the work',
      'Card and bank transfer payments',
      'Automatic payment reminders',
      'Partial payments and deposits',
      'Uses your existing Stripe account',
    ],
    steps: [
      'Connect your Stripe account in Settings → Billing',
      'Set your default payment terms and reminder schedule',
      'Create an invoice from any project',
    ],
  },
  {
    slug: 'quickbooks',
    name: 'QuickBooks',
    category: 'billing',
    short: 'Two-way invoice and payment sync with QuickBooks Online.',
    plan: 'agency',
    featured: true,
    icon: 'quickbooks',
    overview: `
Invoices created in Ferrybox appear in QuickBooks Online, and payments recorded in either place sync to the other. Your accountant works in QuickBooks; your clients never have to.

Customers are matched by email, and new ones are created when needed.`,
    capabilities: [
      'Two-way sync of invoices and payments',
      'Match customers by email',
      'Map items and tax rates',
      'Sync history you can audit',
    ],
    steps: [
      'Connect QuickBooks Online in Settings → Billing',
      'Map your income account and tax rates',
      'Choose a start date for the sync',
    ],
  },
  {
    slug: 'xero',
    name: 'Xero',
    category: 'billing',
    short: 'Two-way invoice and payment sync with Xero.',
    plan: 'agency',
    featured: true,
    icon: 'xero',
    overview: `
Invoices and payments sync both ways with Xero, including partial payments and credit notes. Reconciliation stays in Xero, where your bookkeeper expects it.

Tracking categories can be set per project, so profitability reports line up with your client work.`,
    capabilities: [
      'Two-way sync of invoices and payments',
      'Partial payments and credit notes',
      'Tracking categories per project',
    ],
    steps: [
      'Connect Xero in Settings → Billing',
      'Map accounts, tax rates and tracking categories',
      'Choose a start date for the sync',
    ],
  },
  {
    slug: 'harvest',
    name: 'Harvest',
    category: 'billing',
    short: 'Pull tracked time into invoices and show budget burn to clients.',
    plan: 'agency',
    status: 'comingSoon',
    color: '#FA5D00',
    overview: `
We're building a Harvest integration that pulls tracked hours into Ferrybox invoices and shows clients how much of the budget is used – if you choose to share it.

Book a demo if you'd like early access.`,
    capabilities: [
      'Tracked time as invoice lines',
      'Optional budget view for clients',
      'Project mapping between Harvest and Ferrybox',
    ],
    steps: [
      'Book a demo and ask for early access',
      "We'll enable it on your workspace when it's ready",
    ],
  },
  {
    slug: 'hubspot',
    name: 'HubSpot',
    category: 'crm',
    short: 'Create a client portal when a HubSpot deal is won, with contacts already invited.',
    plan: 'agency',
    featured: true,
    icon: 'hubspot',
    overview: `
When a deal moves to Closed won, Ferrybox creates a portal from the template you choose and invites the deal's contacts. The client's first experience is a ready portal, not a setup email.

Portal activity is logged on the company timeline in HubSpot, so account managers see it too.`,
    capabilities: [
      'Create a portal when a deal is won',
      "Invite the deal's contacts automatically",
      'Log portal activity on the company timeline',
      'Pick a template per pipeline',
    ],
    steps: [
      'Connect HubSpot in Settings → Integrations',
      'Choose a pipeline and the stage that creates a portal',
      'Pick the project template to use',
    ],
  },
  {
    slug: 'pipedrive',
    name: 'Pipedrive',
    category: 'crm',
    short: 'Open a portal from a won Pipedrive deal in one click.',
    setup: 'zapier',
    plan: 'studio',
    color: '#017737',
    overview: `
A Zapier template creates a Ferrybox portal when a Pipedrive deal is marked won, using the deal's organisation name and contact person.

Setup takes a few minutes and needs a Zapier account.`,
    capabilities: [
      'Create a portal when a deal is won',
      "Invite the deal's contact person",
      'Name the portal after the organisation',
    ],
    steps: [
      'Open the Ferrybox + Pipedrive template in Zapier',
      'Connect both accounts',
      'Pick the project template and turn the Zap on',
    ],
  },
  {
    slug: 'salesforce',
    name: 'Salesforce',
    category: 'crm',
    short: 'Sync accounts and contacts, and log portal activity on the account timeline.',
    plan: 'enterprise',
    color: '#00A1E0',
    overview: `
For larger agencies on Salesforce, Ferrybox syncs accounts and contacts and logs approvals, invoices and payments as activities on the account.

Field mapping and sync rules are set up with your success manager during onboarding.`,
    capabilities: [
      'Sync accounts and contacts',
      'Log approvals and payments as activities',
      'Custom field mapping',
      'Sandbox support for testing',
    ],
    steps: [
      'Install the Ferrybox package from AppExchange',
      'Map fields with your success manager',
      'Test in a sandbox, then turn on sync in production',
    ],
  },
  {
    slug: 'webflow',
    name: 'Webflow',
    category: 'websites',
    short: 'Collect client comments on Webflow staging sites, pinned to the element.',
    plan: 'studio',
    icon: 'webflow',
    overview: `
Share a webflow.io staging link in a portal and clients can click any element to comment on it. Comments are tied to the published version, so feedback on yesterday's build doesn't get mixed with today's.

Designers see the comments in Ferrybox with the element and breakpoint noted.`,
    capabilities: [
      'Comments pinned to page elements',
      'Breakpoint noted on every comment',
      'Comments tied to the publish they were made on',
    ],
    steps: [
      'Connect Webflow and choose a site',
      'Add the staging URL to a portal',
      'Share the portal link with your client',
    ],
  },
  {
    slug: 'wordpress',
    name: 'WordPress',
    category: 'websites',
    short: 'Review WordPress staging pages with comments pinned to the live layout.',
    plan: 'studio',
    status: 'beta',
    icon: 'wordpress',
    overview: `
Install the plugin on a staging site and clients can comment on any page without a WordPress login. Comments appear in the portal with a screenshot of what the client saw.

This integration is in beta and works best with block themes.`,
    capabilities: [
      'Comment on staging pages without a WordPress login',
      'Screenshot attached to each comment',
      'Works with block themes',
    ],
    steps: [
      'Install the Ferrybox plugin on your staging site',
      'Paste your workspace key in Settings → Ferrybox',
      'Add the staging URL to a portal',
    ],
  },
  {
    slug: 'github',
    name: 'GitHub',
    category: 'websites',
    short: 'Link pull requests to deliverables and show preview deploys to clients.',
    plan: 'agency',
    icon: 'github',
    overview: `
Link a pull request to a deliverable and its preview deploy shows up in the portal as a version clients can comment on. When the PR merges, the deliverable moves to delivered.

Clients see the preview, not the code – no GitHub account needed.`,
    capabilities: [
      'Preview deploys as versions in the portal',
      'Client comments on preview URLs',
      'Mark deliverables delivered when a PR merges',
    ],
    steps: [
      'Install the Ferrybox GitHub App on your organisation',
      'Choose repositories',
      'Mention the deliverable ID in a pull request description',
    ],
  },
  {
    slug: 'zapier',
    name: 'Zapier',
    category: 'automation',
    short: 'Connect Ferrybox to 6,000+ apps with triggers for comments, approvals and payments.',
    plan: 'studio',
    // seed-content marks 11 as featured; the home grid needs 12.
    featured: true,
    icon: 'zapier',
    overview: `
If we don't have a native integration, Zapier probably does. Ferrybox triggers on new comments, approvals, change requests, invoices and payments, and has actions to create portals and upload versions.

Ready-made templates cover Trello, Pipedrive and a dozen other tools.`,
    capabilities: [
      'Triggers for comments, approvals, invoices and payments',
      'Actions to create portals and upload versions',
      'Ready-made templates',
    ],
    steps: [
      'Search for Ferrybox in Zapier',
      'Connect with your workspace API key',
      'Start from a template or build your own Zap',
    ],
  },
  {
    slug: 'make',
    name: 'Make',
    category: 'automation',
    short: 'Build multi-step workflows on Ferrybox events in Make scenarios.',
    plan: 'studio',
    icon: 'make',
    overview: `
Make is a good fit for workflows with branches: route approvals by client, enrich invoices with data from your CRM, or post to different channels depending on the project.

Every Ferrybox event is available as a trigger module.`,
    capabilities: [
      'Every Ferrybox event as a trigger module',
      'Actions to create portals, versions and invoices',
      'Branching and filters for complex workflows',
    ],
    steps: [
      'Add the Ferrybox app in Make',
      'Connect with your workspace API key',
      'Build a scenario starting from a Ferrybox trigger',
    ],
  },
]

/** Simple Icons dropped some brands; those get a monogram in the same single-colour style. */
function monogram(name: string) {
  const letter = name.charAt(0)
  return `<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>${name}</title><mask id="m"><rect width="24" height="24" fill="#fff"/><text x="12" y="16.6" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="700" fill="#000">${letter}</text></mask><rect width="24" height="24" rx="5" mask="url(#m)"/></svg>`
}

function logo(integration: Integration) {
  if (!integration.icon) {
    return { svg: monogram(integration.name), hex: integration.color ?? '#0E1B2C' }
  }
  const key = `si${integration.icon.charAt(0).toUpperCase()}${integration.icon.slice(1)}`
  const icon = (simpleIcons as Record<string, { svg: string; hex: string } | undefined>)[key]
  if (!icon) throw new Error(`Simple Icons has no "${integration.icon}"`)
  return { svg: icon.svg, hex: `#${icon.hex}` }
}

export const integrationCategories: SeedDocument[] = categories.map(([key, title], index) => ({
  _id: `intcat-${key}`,
  _type: 'integrationCategory',
  title,
  slug: slug(key),
  order: index + 1,
}))

export const integrationDocs: SeedDocument[] = integrations.map((integration) => {
  const { svg, hex } = logo(integration)
  return {
    _id: `integration-${integration.slug}`,
    _type: 'integration',
    name: integration.name,
    slug: slug(integration.slug),
    shortDescription: integration.short,
    overview: md(integration.overview),
    capabilities: integration.capabilities,
    setupSteps: integration.steps,
    logo: uploadSvg(svg, `${integration.slug}.svg`),
    brandColor: hex.toUpperCase(),
    category: ref(`intcat-${integration.category}`),
    setupType: integration.setup ?? 'native',
    status: integration.status ?? 'available',
    minPlan: ref(`plan-${integration.plan}`),
    featured: integration.featured ?? false,
  }
})
