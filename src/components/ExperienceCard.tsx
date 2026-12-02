import type { CSSProperties } from 'react'

import type { Service } from '@/domain/content'

import { SiteImage } from './SiteImage'

type Props = { service: Service; detail: string; index: number; sizes: string }

/** Portrait card with the text laid over a darkened photo. */
export function ExperienceCard({ service, detail, index, sizes }: Props) {
  return (
    <article
      data-reveal=""
      style={{ '--i': index } as CSSProperties}
      className="group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[2rem] bg-night p-6 text-white"
    >
      {service.image ? (
        <SiteImage
          image={service.image}
          sizes={sizes}
          className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-[1.2s] ease-(--ease-out-soft) group-hover:scale-110 motion-reduce:transition-none"
        />
      ) : null}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/60 to-transparent"
      />
      <h3 className="display text-3xl">{service.name}</h3>
      <p className="mt-2 text-white/90">{service.description}</p>
      <p className="mt-4 inline-flex self-start rounded-full bg-white/15 px-3 py-1 text-sm font-semibold backdrop-blur">
        {detail}
      </p>
    </article>
  )
}
