import Link from 'next/link'
import type { ReactNode } from 'react'

type Tone = 'light' | 'muted' | 'night'

type Props = {
  id: string
  title: string
  intro?: string
  children: ReactNode
  tone?: Tone
  link?: { href: string; label: string }
}

const TONES: Record<Tone, string> = {
  light: 'bg-surface text-ink',
  muted: 'bg-surface-muted text-ink',
  night: 'bg-night text-white',
}

/** Page section: a landmark region named by its heading. */
export function Section({ id, title, intro, children, tone = 'light', link }: Props) {
  const linkClass =
    tone === 'night'
      ? 'border-white/60 text-white hover:bg-white hover:text-ink'
      : 'border-ink text-ink hover:bg-ink hover:text-white'
  return (
    <section aria-labelledby={`${id}-title`} className={`relative ${TONES[tone]}`}>
      <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 sm:mb-14">
          <div data-reveal="">
            <h2 id={`${id}-title`} className="max-w-3xl text-[clamp(2rem,9vw,3.75rem)]">
              {title}
            </h2>
            {intro ? (
              <p
                className={`mt-4 max-w-xl text-lg ${tone === 'night' ? 'text-foam' : 'text-ink-muted'}`}
              >
                {intro}
              </p>
            ) : null}
          </div>
          {link ? (
            <Link
              data-reveal=""
              href={link.href}
              className={`inline-flex min-h-11 items-center rounded-full border-2 px-5 font-semibold transition-colors ${linkClass}`}
            >
              {link.label}
            </Link>
          ) : null}
        </div>
        {children}
      </div>
    </section>
  )
}
