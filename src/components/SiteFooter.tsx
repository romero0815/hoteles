import Link from 'next/link'

import type { Hotel } from '@/domain/content'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { localizedPath } from '@/lib/localePath'

import { ContactDetails } from './ContactDetails'

type Props = { locale: Locale; dictionary: Dictionary; hotel: Hotel }

const PAGES = ['rooms', 'experiences', 'gallery', 'location', 'booking'] as const

export function SiteFooter({ locale, dictionary, hotel }: Props) {
  const labels = { ...dictionary.nav, booking: dictionary.nav.book }
  return (
    <footer className="overflow-hidden bg-night text-white">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 pt-20 pb-12 lg:grid-cols-[1fr_auto_auto] lg:gap-20">
        <div>
          <p className="display text-4xl">{hotel.name}</p>
          <p className="mt-3 max-w-xs text-foam">{hotel.tagline}</p>
        </div>
        <nav aria-label={dictionary.footer.pages}>
          <ul className="space-y-1">
            {PAGES.map((page) => (
              <li key={page}>
                <Link
                  href={localizedPath(locale, page)}
                  className="inline-flex min-h-9 items-center rounded text-foam hover:text-white"
                >
                  {labels[page]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ContactDetails hotel={hotel} dictionary={dictionary} inverted />
      </div>
      {/* Decorative wordmark drawn as generated content: it is not text to read. */}
      <div
        aria-hidden="true"
        data-text={hotel.name}
        className="display -mb-[0.2em] text-center text-[14.5vw] leading-none whitespace-nowrap text-night-soft select-none before:content-[attr(data-text)]"
      />
      <div className="border-t border-night-line">
        <div className="mx-auto max-w-6xl px-4 py-5 pb-24 text-sm text-foam lg:pb-5">
          <p>
            {dictionary.site.demoNotice}{' '}
            <Link
              href={localizedPath(locale, 'credits')}
              className="rounded text-white underline underline-offset-4 hover:no-underline"
            >
              {dictionary.credits.title}
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
