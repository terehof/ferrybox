import { cta, ref, slug, type SeedDocument } from '../helpers'

export const PLAN_IDS = ['plan-free', 'plan-studio', 'plan-agency', 'plan-enterprise'] as const

export const plans: SeedDocument[] = [
  {
    _id: 'plan-free',
    _type: 'pricingPlan',
    name: 'Free',
    slug: slug('free'),
    order: 1,
    tagline: 'For freelancers and tiny teams trying it out',
    isCustom: false,
    priceMonthly: 0,
    priceAnnual: 0,
    minSeats: 1,
    maxSeats: 2,
    highlights: [
      '2 team seats',
      '3 active client portals',
      'Unlimited clients',
      'Comments and approvals',
      '5 GB storage',
    ],
    cta: cta('Start free', '/book-a-demo?plan=free', 'secondary'),
  },
  {
    _id: 'plan-studio',
    _type: 'pricingPlan',
    name: 'Studio',
    slug: slug('studio'),
    order: 2,
    tagline: 'For studios that want every client in one place',
    isCustom: false,
    priceMonthly: 25,
    priceAnnual: 20,
    minSeats: 3,
    highlights: [
      'Everything in Free',
      'Unlimited portals',
      'Custom domain and branding',
      'Stripe invoices',
      'Figma, Drive and Slack integrations',
      '1 TB storage',
    ],
    cta: cta('Start free trial', '/book-a-demo?plan=studio', 'secondary'),
  },
  {
    _id: 'plan-agency',
    _type: 'pricingPlan',
    name: 'Agency',
    slug: slug('agency'),
    order: 3,
    tagline: 'For agencies that need control at scale',
    isCustom: false,
    priceMonthly: 40,
    priceAnnual: 32,
    minSeats: 10,
    badge: 'Most popular',
    highlights: [
      'Everything in Studio',
      'SSO with Google and Microsoft',
      'Roles and permissions',
      'Approval certificates and audit log',
      'QuickBooks and Xero sync',
      '5 TB storage',
      'Guided onboarding',
    ],
    cta: cta('Start free trial', '/book-a-demo?plan=agency'),
  },
  {
    _id: 'plan-enterprise',
    _type: 'pricingPlan',
    name: 'Enterprise',
    slug: slug('enterprise'),
    order: 4,
    tagline: 'For large and regulated teams',
    isCustom: true,
    minSeats: 1,
    highlights: [
      'Everything in Agency',
      'SAML SSO and SCIM',
      'EU or US data residency',
      '99.95% uptime SLA',
      'Named success manager',
      'Security review',
    ],
    cta: cta('Talk to sales', '/book-a-demo?plan=enterprise', 'secondary'),
  },
]

type Cell = boolean | string
type Row = [key: string, label: string, values: [Cell, Cell, Cell, Cell], tooltip?: string]

const groups: [group: string, rows: Row[]][] = [
  [
    'Portals & branding',
    [
      ['portals', 'Active client portals', ['3', 'Unlimited', 'Unlimited', 'Unlimited']],
      [
        'clients',
        'Clients and client reviewers',
        ['Unlimited', 'Unlimited', 'Unlimited', 'Unlimited'],
      ],
      [
        'custom-domain',
        'Custom domain',
        [false, true, true, true],
        'Portals at clients.youragency.com instead of youragency.ferrybox.app.',
      ],
      ['remove-branding', 'Remove Ferrybox branding', [false, true, true, true]],
      ['email-sender', 'Branded email sender', [false, false, true, true]],
    ],
  ],
  [
    'Review & approvals',
    [
      ['image-pdf-comments', 'Comments on images and PDFs', [true, true, true, true]],
      ['video-url-comments', 'Video and live-URL comments', [false, true, true, true]],
      ['version-compare', 'Version compare', [false, true, true, true]],
      ['approval-reminders', 'Approval reminders', [false, true, true, true]],
      [
        'approval-certificates',
        'Approval certificates (PDF)',
        [false, false, true, true],
        'A PDF with who approved what and when – handy to attach to invoices.',
      ],
    ],
  ],
  [
    'Files & delivery',
    [
      ['storage', 'Storage', ['5 GB', '1 TB', '5 TB', 'Custom']],
      ['max-file-size', 'Max file size', ['2 GB', '20 GB', '50 GB', '100 GB']],
      ['file-sync', 'Drive, Dropbox and Figma sync', [false, true, true, true]],
      ['watermarks', 'Watermarked previews', [false, false, true, true]],
    ],
  ],
  [
    'Billing',
    [
      ['stripe-invoices', 'Stripe invoices in portal', [false, true, true, true]],
      ['accounting-sync', 'QuickBooks and Xero sync', [false, false, true, true]],
    ],
  ],
  [
    'Security & admin',
    [
      ['sso', 'SSO (Google, Microsoft)', [false, false, true, true]],
      [
        'saml-scim',
        'SAML SSO and SCIM',
        [false, false, false, true],
        'Add and remove users automatically from your identity provider.',
      ],
      ['roles', 'Roles and permissions', ['Basic', 'Basic', 'Advanced', 'Advanced']],
      ['audit-log', 'Audit log', [false, false, '90 days', 'Unlimited']],
      ['data-residency', 'Data residency (EU/US)', [false, false, false, true]],
    ],
  ],
  [
    'Support',
    [
      ['help-center', 'Help center and email', [true, true, true, true]],
      ['response-time', 'Response time', ['3 days', '1 business day', '4 hours', '1 hour, 24/7']],
      ['onboarding', 'Guided onboarding', [false, '$490', 'Included', 'Included']],
      ['uptime-sla', 'Uptime SLA', [false, false, '99.9%', '99.95%']],
    ],
  ],
]

let order = 0

export const features: SeedDocument[] = groups.flatMap(([group, rows]) =>
  rows.map(([key, label, values, tooltip]) => ({
    _id: `feature-${key}`,
    _type: 'pricingFeature',
    group,
    label,
    ...(tooltip && { tooltip }),
    order: ++order,
    values: values.map((value, index) => ({
      _type: 'planValue',
      plan: ref(PLAN_IDS[index] ?? ''),
      // Text cells ("5 GB", "Basic") count as included; false is a dash.
      included: value !== false,
      ...(typeof value === 'string' && { text: value }),
    })),
  })),
)
