// Icon keys editors can pick in feature grids. The schema stores the key;
// the front end maps it to a Lucide icon (timeline → GanttChart).
export const FEATURE_ICONS = [
  { title: 'Globe', value: 'globe' },
  { title: 'Link', value: 'link' },
  { title: 'Folder', value: 'folder' },
  { title: 'Timeline', value: 'timeline' },
  { title: 'Shield', value: 'shield' },
  { title: 'Bell', value: 'bell' },
  { title: 'Message', value: 'message-square' },
  { title: 'Check', value: 'check-circle' },
  { title: 'Credit card', value: 'credit-card' },
  { title: 'Lightning', value: 'zap' },
  { title: 'People', value: 'users' },
  { title: 'Lock', value: 'lock' },
  { title: 'Clock', value: 'clock' },
  { title: 'Layers', value: 'layers' },
] as const

export type FeatureIcon = (typeof FEATURE_ICONS)[number]['value']
