import type { MetadataRoute } from 'next'

import { getRoomSlugs } from '@/lib/content'
import { getEnv } from '@/lib/env'
import { sitemapEntries } from '@/lib/seo'

/** `/sitemap.xml`: every indexable page in es and en with its alternatives. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapEntries(getEnv().serverUrl, await getRoomSlugs())
}
