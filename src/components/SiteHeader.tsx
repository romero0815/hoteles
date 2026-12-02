'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { localizedPath } from '@/lib/localePath'

import { LanguageSwitcher } from './LanguageSwitcher'
import { MainNav } from './MainNav'

type Props = { locale: Locale; dictionary: Dictionary; name: string }

/**
 * Floats over the dark top of every page. Once the page scrolls it shrinks
 * into a frosted pill, so booking stays one tap away.
 */
export function SiteHeader({ locale, dictionary, name }: Props) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-30 px-3 pt-3">
      <div
        data-scrolled={scrolled || undefined}
        className="relative mx-auto flex max-w-6xl items-center gap-1 rounded-full px-3 py-1.5 text-white transition-[background-color,box-shadow,max-width] duration-500 ease-(--ease-out-soft) data-scrolled:max-w-5xl data-scrolled:bg-night/85 data-scrolled:shadow-[0_10px_40px_-12px_rgb(0_0_0/0.6)] data-scrolled:backdrop-blur-xl sm:gap-3 sm:px-4"
      >
        <Link
          href={localizedPath(locale)}
          className="mr-auto flex min-h-11 min-w-0 items-center gap-2 rounded-full font-display text-lg leading-none whitespace-nowrap sm:text-2xl"
        >
          <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8 shrink-0">
            <circle cx="16" cy="16" r="16" fill="#f2593b" />
            <circle cx="16" cy="13" r="5.5" fill="#ffc542" />
            <path
              fill="#071a24"
              d="M2.5 21c3.4-2.6 6.4-2.6 9.4 0s6.4 2.6 9.6 0 6.2-2.4 8.4-.8A16 16 0 0 1 2.5 21Z"
            />
          </svg>
          <span className="display min-w-0 truncate">{name}</span>
        </Link>
        <div className="order-last lg:order-none">
          <MainNav locale={locale} labels={dictionary.nav} />
        </div>
        <LanguageSwitcher locale={locale} labels={dictionary.language} />
        <Link
          href={localizedPath(locale, 'booking')}
          className="hidden min-h-11 items-center rounded-full bg-accent px-5 font-semibold sm:flex text-accent-ink shadow-[0_6px_20px_-6px_rgb(199_58_31/0.8)] transition-transform hover:-translate-y-0.5"
        >
          {dictionary.nav.book}
        </Link>
      </div>
    </header>
  )
}
