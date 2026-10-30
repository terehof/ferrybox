import {
  Bell,
  ChartGantt,
  CircleCheck,
  Clock,
  CreditCard,
  Folder,
  Globe,
  Layers,
  Link,
  Lock,
  MessageSquare,
  Shield,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react'

import type { FeatureIcon as FeatureIconName } from '@/sanity/lib/icons'

const ICONS = {
  globe: Globe,
  link: Link,
  folder: Folder,
  timeline: ChartGantt,
  shield: Shield,
  bell: Bell,
  'message-square': MessageSquare,
  'check-circle': CircleCheck,
  'credit-card': CreditCard,
  zap: Zap,
  users: Users,
  lock: Lock,
  clock: Clock,
  layers: Layers,
} satisfies Record<FeatureIconName, LucideIcon>

export function FeatureIcon({ name, className }: { name: string; className?: string }) {
  const Icon = name in ICONS ? ICONS[name as FeatureIconName] : Layers
  return <Icon aria-hidden className={className} strokeWidth={1.75} />
}
