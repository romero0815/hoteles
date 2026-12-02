import type { CSSProperties } from 'react'

import { CountUp } from '@/components/motion/CountUp'
import { SiteImage } from '@/components/SiteImage'
import type { Hotel } from '@/domain/content'
import type { Dictionary } from '@/i18n/dictionaries'

type Props = {
  hotel: Hotel
  dictionary: Dictionary
  locale: string
  stats: { rooms: number; steps: number; experiences: number }
}

/** Highlights as coloured blocks, each with its own text colour that meets AA. */
const BLOCKS = ['bg-coral text-night', 'bg-lagoon text-white', 'bg-palm text-white'] as const

/** Value proposition: what the place is like, in numbers and in three promises. */
export function About({ hotel, dictionary, locale, stats }: Props) {
  const { about, highlights } = hotel
  const statLabels = dictionary.home.stats
  return (
    <section aria-labelledby="about-title" className="bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[6fr_5fr] lg:items-center">
          <div>
            <h2 id="about-title" data-reveal="" className="text-4xl sm:text-6xl">
              {about.title}
            </h2>
            <div className="mt-6 max-w-prose space-y-4 text-lg leading-relaxed text-ink-muted">
              {about.paragraphs.map((paragraph, i) => (
                <p key={paragraph} data-reveal="" style={{ '--i': i + 1 } as CSSProperties}>
                  {paragraph}
                </p>
              ))}
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-8">
              {(['rooms', 'steps', 'experiences'] as const).map((key, i) => (
                <div key={key} data-reveal="" style={{ '--i': i } as CSSProperties}>
                  <dt className="text-sm text-ink-muted">{statLabels[key]}</dt>
                  <dd className="display order-first text-4xl sm:text-5xl">
                    <CountUp value={stats[key]} locale={locale} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div data-reveal="pop" className="relative">
            <SiteImage
              image={about.image}
              sizes="(min-width: 1024px) 480px, 100vw"
              className="aspect-[4/5] w-full rounded-[2.5rem] object-cover"
            />
            <p className="display absolute -bottom-6 -left-4 rotate-[-4deg] rounded-full bg-mango px-6 py-3 text-xl text-night shadow-xl sm:-left-10">
              {hotel.tagline}
            </p>
          </div>
        </div>

        <ul aria-label={dictionary.home.highlights} className="mt-24 grid gap-4 sm:grid-cols-3">
          {highlights.map(({ title, description }, i) => (
            <li
              key={title}
              data-reveal="pop"
              style={{ '--i': i } as CSSProperties}
              className={`flex min-h-56 flex-col justify-end rounded-[2rem] p-7 transition-transform duration-500 ease-(--ease-spring) hover:-translate-y-1.5 hover:-rotate-1 ${BLOCKS[i % BLOCKS.length]}`}
            >
              <h3 className="display text-3xl">{title}</h3>
              <p className="mt-2 text-lg">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
