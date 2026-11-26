import { SITIO_URL } from '@/lib/sitio'
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${SITIO_URL}/sitemap.xml`,
  }
}
