import type { MetadataRoute } from 'next'

import { getEnv } from '@/lib/env'
import { robotsRules } from '@/lib/seo'

/** `/robots.txt`: everything is crawlable except the booking flow. */
export default function robots(): MetadataRoute.Robots {
  return robotsRules(getEnv().serverUrl)
}
