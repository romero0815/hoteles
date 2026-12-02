'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { localizedPath } from '@/lib/localePath'

type Props = { locale: Locale; labels: Dictionary['nav'] }

const PAGES = ['rooms', 'experiences', 'gallery', 'location'] as const

/** Inline navigation on wide screens and a full-width sheet on small ones. */
export function MainNav({ locale, labels }: Props) {
  const pathname = usePathname()
  // Remembers where it was opened: navigating closes it without an effect.
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === pathname
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenAt(null)
        button.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <nav aria-label={labels.label}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="main-menu"
        aria-label={open ? labels.closeMenu : labels.openMenu}
        onClick={() => setOpenAt(open ? null : pathname)}
        className="flex size-11 items-center justify-center rounded-full hover:bg-white/10 lg:hidden"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
        </svg>
      </button>
      <ul
        id="main-menu"
        className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full mt-2 flex-col rounded-3xl bg-night p-3 shadow-2xl ring-1 ring-night-line lg:static lg:mt-0 lg:flex lg:flex-row lg:gap-1 lg:bg-transparent lg:p-0 lg:shadow-none lg:ring-0`}
      >
        {PAGES.map((page, index) => {
          const href = localizedPath(locale, page)
          const current = pathname === href || pathname.startsWith(`${href}/`)
          return (
            <li
              key={page}
              style={{ '--i': index } as React.CSSProperties}
              className={open ? 'hero-pop [--delay:calc(var(--i)*60ms)] lg:animate-none' : ''}
            >
              <Link
                href={href}
                aria-current={current ? 'page' : undefined}
                className="flex min-h-12 items-center rounded-full px-4 font-display text-2xl hover:bg-white/10 aria-[current=page]:bg-white/15 lg:min-h-11 lg:font-sans lg:text-base lg:font-medium"
              >
                {labels[page]}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
