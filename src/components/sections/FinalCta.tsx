import Link from 'next/link'

import { SiteImage } from '@/components/SiteImage'
import type { ImageAsset } from '@/domain/content'

type Props = {
  title: string
  body: string
  action: { href: string; label: string }
  images: ImageAsset[]
}

const PHOTO_PLACES = [
  'left-[4%] top-[12%] w-44 rotate-[-8deg] [--tilt:-8deg]',
  'right-[5%] top-[18%] w-52 rotate-[6deg] [--tilt:6deg] [animation-delay:-3s]',
  'right-[14%] bottom-[8%] w-40 rotate-[-4deg] [--tilt:-4deg] [animation-delay:-5s]',
]

/** Closing call to action on coral, with a few photos floating around it. */
export function FinalCta({ title, body, action, images }: Props) {
  return (
    <section
      aria-labelledby="cta-title"
      className="loops relative overflow-hidden bg-coral text-night"
    >
      <div aria-hidden="true" className="hidden lg:block">
        {images.slice(0, PHOTO_PLACES.length).map((image, i) => (
          <div key={image.src} className={`absolute ${PHOTO_PLACES[i]} animate-drift`}>
            <SiteImage
              image={image}
              sizes="208px"
              className="aspect-[4/5] w-full rounded-3xl object-cover shadow-2xl ring-4 ring-white"
              decorative
            />
          </div>
        ))}
      </div>
      <div className="relative mx-auto max-w-3xl px-4 py-28 text-center sm:py-40">
        <h2 id="cta-title" data-reveal="pop" className="text-5xl sm:text-7xl">
          {title}
        </h2>
        <p data-reveal="" className="mx-auto mt-6 max-w-lg text-lg sm:text-xl [--i:1]">
          {body}
        </p>
        <Link
          data-reveal="pop"
          href={action.href}
          className="mt-10 inline-flex min-h-14 items-center rounded-full bg-night px-8 text-lg font-semibold text-white shadow-2xl transition-transform duration-300 ease-(--ease-spring) [--i:2] hover:scale-105"
        >
          {action.label}
        </Link>
      </div>
    </section>
  )
}
