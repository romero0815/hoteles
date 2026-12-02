import type { ReactNode } from 'react'

import type { ImageAsset } from '@/domain/content'

import { SiteImage } from './SiteImage'

type Props = { title: string; intro?: string; image?: ImageAsset; children?: ReactNode }

/** Dark title band of the inner pages; the header floats over it. */
export function PageHeader({ title, intro, image, children }: Props) {
  return (
    <div className="relative isolate overflow-hidden bg-night text-white">
      {image ? (
        <>
          <SiteImage
            image={image}
            sizes="100vw"
            className="absolute inset-0 -z-20 size-full scale-105 object-cover"
            decorative
            lcp
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/75 to-night/40"
          />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="absolute -top-40 -right-40 -z-10 size-[34rem] rounded-full bg-lagoon/40 blur-3xl"
        />
      )}
      <div className="mx-auto max-w-6xl px-4 pt-36 pb-14 sm:pt-44 sm:pb-20">
        <h1 className="max-w-4xl text-[clamp(2rem,9vw,4.5rem)]">
          {title.split(' ').map((word, i) => (
            <span key={i} className="hero-word" style={{ '--i': i } as React.CSSProperties}>
              {word}&nbsp;
            </span>
          ))}
        </h1>
        {intro ? (
          <p className="hero-pop mt-5 max-w-xl text-lg text-foam [--delay:0.4s] sm:text-xl">
            {intro}
          </p>
        ) : null}
        {children}
      </div>
    </div>
  )
}
