import { SiteImage } from '@/components/SiteImage'
import type { ImageAsset } from '@/domain/content'

type Item = { name: string; image: ImageAsset | null }
type Props = { label: string; items: Item[] }

function Sun() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 shrink-0">
      <circle cx="12" cy="12" r="4.5" fill="currentColor" />
      <path
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"
      />
    </svg>
  )
}

/**
 * Two ribbons crossing over the seam between the hero and the next section.
 * The front one lists the experiences with a small photo and is read once by
 * assistive tech; the back one only echoes the names in outline, as decoration.
 */
export function Marquee({ label, items }: Props) {
  const front = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-6 pr-6">
      {items.map(({ name, image }) => (
        <li key={name} className="flex items-center gap-6">
          <span className="flex items-center gap-3">
            {image ? (
              <SiteImage
                image={image}
                sizes="48px"
                className="size-12 rounded-full object-cover ring-[3px] ring-white sm:size-14"
                decorative
              />
            ) : null}
            <span className="display text-2xl whitespace-nowrap text-night sm:text-3xl">
              {name}
            </span>
          </span>
          <span className="text-accent">
            <Sun />
          </span>
        </li>
      ))}
    </ul>
  )
  const back = (
    <div className="flex shrink-0 items-center gap-8 pr-8">
      {items.map(({ name }) => (
        <span
          key={name}
          className="display text-3xl whitespace-nowrap text-transparent [-webkit-text-stroke:1.5px_var(--color-night)] sm:text-4xl"
        >
          {name}
        </span>
      ))}
    </div>
  )

  return (
    <section
      aria-label={label}
      className="loops relative z-10 -mt-14 -mb-10 overflow-hidden py-10 sm:-mt-16"
    >
      <div
        aria-hidden="true"
        className="relative -mx-8 rotate-[2.5deg] bg-coral py-2.5 shadow-xl sm:py-3"
      >
        <div className="flex w-max animate-marquee [animation-direction:reverse] [animation-duration:60s]">
          {back}
          {back}
        </div>
      </div>
      <div className="relative -mx-8 -mt-4 -rotate-[2deg] bg-mango py-3 shadow-[0_18px_40px_-18px_rgb(7_26_36/0.55)] sm:-mt-5 sm:py-4">
        <div className="flex w-max animate-marquee [animation-duration:45s] hover:[animation-play-state:paused]">
          {front(false)}
          {front(true)}
        </div>
      </div>
    </section>
  )
}
