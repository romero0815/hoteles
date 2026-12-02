'use client'

import { useParams } from 'next/navigation'

import { defaultLocale, isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'

type Props = {
  error: unknown
  retry: () => void
}

/** Error page inside the site layout; never shows error details to visitors. */
export default function ErrorPage({ retry }: Props) {
  const params = useParams<{ locale?: string }>()
  const locale = params.locale && isLocale(params.locale) ? params.locale : defaultLocale
  const { error } = getDictionary(locale)
  return (
    <section className="bg-night px-4 pt-40 pb-24 text-center text-white">
      <h1 className="text-3xl font-semibold">{error.title}</h1>
      <p className="mt-4 text-foam">{error.body}</p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-8 inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-semibold text-accent-ink"
      >
        {error.retry}
      </button>
    </section>
  )
}
