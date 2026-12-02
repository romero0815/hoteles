'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'

import { defaultLocale, isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { localizedPath } from '@/lib/localePath'

/** 404 inside the site layout. `not-found` receives no props: the locale comes from the URL. */
export default function NotFound() {
  const params = useParams<{ locale?: string }>()
  const locale = params.locale && isLocale(params.locale) ? params.locale : defaultLocale
  const { notFound } = getDictionary(locale)
  return (
    <section className="bg-night px-4 pt-40 pb-24 text-center text-white">
      <p className="text-sm font-semibold tracking-wide text-coral">404</p>
      <h1 className="mt-2 text-3xl font-semibold">{notFound.title}</h1>
      <p className="mt-4 text-foam">{notFound.body}</p>
      <Link
        href={localizedPath(locale)}
        className="mt-8 inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-semibold text-accent-ink"
      >
        {notFound.backHome}
      </Link>
    </section>
  )
}
