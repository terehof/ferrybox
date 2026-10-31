import type { MetadataRoute } from 'next'

import { DEFAULT_TITLE, SITE_NAME } from '@/features/seo/metadata'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: DEFAULT_TITLE,
    short_name: SITE_NAME,
    start_url: '/',
    display: 'browser',
    background_color: '#f7f5f0',
    theme_color: '#0e1b2c',
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/apple-icon.png', type: 'image/png', sizes: '180x180' },
    ],
  }
}
