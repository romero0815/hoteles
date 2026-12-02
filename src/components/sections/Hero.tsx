import type { CSSProperties, ReactNode } from 'react'

import { MotionToggle } from '@/components/motion/MotionToggle'
import { SiteImage } from '@/components/SiteImage'
import type { ImageAsset } from '@/domain/content'
import type { Dictionary } from '@/i18n/dictionaries'

type Props = {
  title: string
  subtitle: string
  images: ImageAsset[]
  labels: Dictionary['home']
  children: ReactNode
}

const LOOP_SECONDS = 24
/** Kept in the right quarter, clear of the title on every screen where chips show (xl). */
const CHIP_PLACES = [
  'top-[24%] right-[4%] [--tilt:-3deg]',
  'top-[46%] right-[7%] [--tilt:2deg] [animation-delay:-2s]',
  'top-[11%] right-[15%] [--tilt:3deg] [animation-delay:-4s]',
]

/**
 * Full-screen opening scene: photos take turns with a slow zoom, the title
 * rises word by word and a few chips float over the sea. Everything that
 * loops can be paused.
 */
export function Hero({ title, subtitle, images, labels, children }: Props) {
  const words = title.split(' ')
  return (
    <section className="loops relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-night text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-20">
        {images.map((image, index) => (
          <div
            key={image.src}
            className="slide absolute inset-0 animate-ken-burns opacity-0"
            style={{
              animationDelay: `${(index * LOOP_SECONDS) / images.length - 1}s`,
              animationDuration: `${LOOP_SECONDS}s`,
            }}
          >
            <SiteImage
              image={image}
              sizes="100vw"
              className="size-full object-cover"
              lcp={index === 0}
              decorative
            />
          </div>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/45 to-night/60"
      />

      <ul aria-label={labels.highlights} className="pointer-events-none hidden xl:block">
        {labels.heroChips.map((chip, index) => (
          <li
            key={chip}
            className={`absolute ${CHIP_PLACES[index] ?? ''} hero-pop`}
            style={{ '--delay': `${1 + index * 0.15}s` } as CSSProperties}
          >
            <span className="block animate-drift rounded-full bg-white/90 px-5 py-2.5 font-semibold text-ink shadow-xl backdrop-blur">
              {chip}
            </span>
          </li>
        ))}
      </ul>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end px-4 pt-32 pb-24 lg:pb-10">
        <h1 className="max-w-4xl text-[clamp(2.5rem,9vw,7.5rem)] leading-[0.95]">
          {words.map((word, i) => (
            <span
              key={i}
              className={`hero-word ${i === words.length - 1 ? 'italic' : ''}`}
              style={{ '--i': i } as CSSProperties}
            >
              {word}
              {i < words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h1>
        <p className="hero-pop mt-6 max-w-lg text-lg text-white/90 [--delay:0.6s] sm:text-xl">
          {subtitle}
        </p>
        <div className="hero-pop mt-10 [--delay:0.85s]">{children}</div>
        <div className="mt-8 flex items-center justify-between gap-4">
          <a
            href="#about-title"
            className="flex min-h-11 items-center gap-2 rounded-full text-sm text-white/80 hover:text-white"
          >
            <span className="flex h-9 w-6 justify-center rounded-full border-2 border-white/60 pt-1.5">
              <span className="block size-1.5 animate-cue rounded-full bg-white" />
            </span>
            {labels.scroll}
          </a>
          <MotionToggle labels={labels} />
        </div>
      </div>
    </section>
  )
}
