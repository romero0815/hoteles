'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

import { type Locale, locales } from '@/i18n/config'
import { switchLocalePath } from '@/lib/localePath'

type Props = {
  locale: Locale
  labels: { label: string } & Record<Locale, string>
}

/** Language switcher that keeps the current page and its search (dates, guests…). */
export function LanguageSwitcher(props: Props) {
  return (
    // Static pages cannot know the query: they get the plain links until hydration.
    <Suspense fallback={<LanguageLinks {...props} query="" />}>
      <LanguageLinksWithQuery {...props} />
    </Suspense>
  )
}

function LanguageLinksWithQuery(props: Props) {
  return <LanguageLinks {...props} query={useSearchParams().toString()} />
}

function LanguageLinks({ locale, labels, query }: Props & { query: string }) {
  const pathname = usePathname()
  return (
    <nav aria-label={labels.label}>
      <ul className="flex items-center">
        {locales.map((target) => (
          <li key={target}>
            {target === locale ? (
              <span
                aria-current="true"
                className="flex min-h-11 items-center rounded-full px-2 text-sm font-bold underline decoration-2 underline-offset-4"
              >
                <span className="sr-only">{labels[target]}</span>
                <span aria-hidden="true">{target.toUpperCase()}</span>
              </span>
            ) : (
              <Link
                href={`${switchLocalePath(pathname, target)}${query ? `?${query}` : ''}`}
                hrefLang={target}
                lang={target}
                className="flex min-h-11 items-center rounded-full px-2 text-sm text-white opacity-100 hover:underline"
              >
                <span className="sr-only">{labels[target]}</span>
                <span aria-hidden="true">{target.toUpperCase()}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}
