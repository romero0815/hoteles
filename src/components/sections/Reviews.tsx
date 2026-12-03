import type { CSSProperties } from 'react'

import { SiteImage } from '@/components/SiteImage'
import type { ImageAsset } from '@/domain/content'
import type { Review } from '@/lib/content'

type Labels = { title: string; intro: string; example: string; stars: string }
type Props = { reviews: Review[]; labels: Labels; background: ImageAsset }

/** Avatar colours, picked by position so neighbouring cards differ. */
const AVATARS = [
  'bg-mango text-night',
  'bg-coral text-night',
  'bg-lagoon text-white',
  'bg-white text-night',
]

function Stars({ rating, label }: { rating: number; label: string }) {
  return (
    <p className="flex gap-0.5 text-mango">
      <span className="sr-only">{label.replace('{rating}', String(rating))}</span>
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          aria-hidden="true"
          viewBox="0 0 20 20"
          className={`size-4 ${i < rating ? '' : 'opacity-30'}`}
          fill="currentColor"
        >
          <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8z" />
        </svg>
      ))}
    </p>
  )
}

/** Frosted glass: translucent fill, blur of what is behind, a light rim and an inner highlight. */
function ReviewCard({ review, index, label }: { review: Review; index: number; label: string }) {
  return (
    <figure className="flex h-full w-[19rem] shrink-0 flex-col rounded-3xl bg-linear-to-br from-white/18 to-white/6 p-6 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_24px_48px_-24px_rgb(0_0_0/0.7)] ring-1 ring-white/20 backdrop-blur-xl sm:w-[22rem]">
      <Stars rating={review.rating} label={label} />
      <blockquote className="mt-4 flex-1 text-[1.05rem] leading-relaxed">
        <p>{review.text}</p>
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`flex size-10 shrink-0 items-center justify-center rounded-full font-bold ${AVATARS[index % AVATARS.length]}`}
        >
          {review.author.charAt(0)}
        </span>
        <span>
          <span className="block font-semibold">{review.author}</span>
          <span className="block text-sm text-white/80">{review.origin}</span>
        </span>
      </figcaption>
    </figure>
  )
}

/**
 * Two rows of glass cards drifting left at different speeds, faded at the
 * edges. Each row is repeated once so the loop has no seam; the copy is hidden
 * from assistive tech. Hover, focus or the hero's pause button stops it.
 */
export function Reviews({ reviews, labels, background }: Props) {
  const half = Math.ceil(reviews.length / 2)
  const rows = [
    { items: reviews.slice(0, half), seconds: 55 },
    { items: reviews.slice(half), seconds: 68 },
  ]
  return (
    <section
      aria-labelledby="reviews-title"
      className="loops relative isolate overflow-hidden bg-night py-20 text-white sm:py-28"
    >
      <SiteImage
        image={background}
        sizes="100vw"
        className="absolute inset-0 -z-20 size-full object-cover"
        decorative
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-night/70" />
      <div
        aria-hidden="true"
        className="absolute top-1/3 -left-24 -z-10 size-96 rounded-full bg-coral/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -right-24 bottom-0 -z-10 size-96 rounded-full bg-lagoon/50 blur-3xl"
      />

      <div className="mx-auto mb-12 max-w-6xl px-4 sm:mb-16">
        <h2 id="reviews-title" data-reveal="" className="max-w-3xl text-[clamp(2rem,9vw,3.75rem)]">
          {labels.title}
        </h2>
        <p data-reveal="" className="mt-4 max-w-xl text-lg text-white/85 [--i:1]">
          {labels.intro}
        </p>
      </div>

      <div className="space-y-5 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] motion-reduce:[mask-image:none]">
        {rows.map((row, r) => (
          <div
            key={r}
            className="group flex w-max animate-marquee gap-5 hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none motion-reduce:justify-center motion-reduce:px-4"
            style={{ animationDuration: `${row.seconds}s` } as CSSProperties}
          >
            {[false, true].map((copy) => (
              <ul
                key={String(copy)}
                aria-hidden={copy || undefined}
                className={`flex shrink-0 gap-5 motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center ${copy ? 'motion-reduce:hidden' : ''}`}
              >
                {row.items.map((review, i) => (
                  <li key={review.id}>
                    <ReviewCard review={review} index={i + r} label={labels.stars} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>

      <p className="mx-auto mt-10 max-w-6xl px-4 text-sm text-white/80">{labels.example}</p>
    </section>
  )
}
