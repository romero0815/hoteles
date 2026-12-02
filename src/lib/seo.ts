import type { Metadata, MetadataRoute } from 'next'

import type { ImageAsset } from '@/domain/content'
import { defaultLocale, type Locale, locales } from '@/i18n/config'
import { localizedPath } from '@/lib/localePath'

/** Indexable pages without parameters, as paths after the locale prefix. */
export const STATIC_PAGES = ['', 'rooms', 'experiences', 'gallery', 'location', 'credits'] as const

export const roomPath = (slug: string) => `rooms/${slug}`

const OG_LOCALES: Record<Locale, string> = { es: 'es_CO', en: 'en_US' }

type Languages = Record<Locale | 'x-default', string>

function languageUrls(path: string, toUrl: (path: string) => string): Languages {
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, toUrl(localizedPath(locale, path))]),
  ) as Record<Locale, string>
  return { ...languages, 'x-default': languages[defaultLocale] }
}

type PageMetadataInput = {
  locale: Locale
  path: string
  title: string | { absolute: string }
  description: string
  siteName: string
  image: ImageAsset
}

/** Title, description, canonical URL, `hreflang` and Open Graph of an indexable page. */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  siteName,
  image,
}: PageMetadataInput): Metadata {
  const url = localizedPath(locale, path)
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageUrls(path, (value) => value) },
    openGraph: {
      type: 'website',
      siteName,
      title: typeof title === 'string' ? title : title.absolute,
      description,
      url,
      locale: OG_LOCALES[locale],
      alternateLocale: locales.filter((other) => other !== locale).map((l) => OG_LOCALES[l]),
      images: [{ url: image.src, width: image.width, height: image.height, alt: image.alt }],
    },
    twitter: { card: 'summary_large_image' },
  }
}

/** Booking pages depend on the visitor's search: never indexed. */
export function bookingMetadata(title: string): Metadata {
  return { title, robots: { index: false, follow: false } }
}

const absolute = (baseUrl: string) => (path: string) => new URL(path, baseUrl).toString()

export function sitemapEntries(
  baseUrl: string,
  roomSlugs: readonly string[],
): MetadataRoute.Sitemap {
  const toUrl = absolute(baseUrl)
  return [...STATIC_PAGES, ...roomSlugs.map(roomPath)].flatMap((path) =>
    locales.map((locale) => ({
      url: toUrl(localizedPath(locale, path)),
      alternates: { languages: languageUrls(path, toUrl) },
    })),
  )
}

/**
 * Booking pages stay crawlable so their `noindex` can be read; blocking them
 * here would let search engines list the bare URL.
 */
export function robotsRules(baseUrl: string): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: absolute(baseUrl)('/sitemap.xml'),
  }
}
