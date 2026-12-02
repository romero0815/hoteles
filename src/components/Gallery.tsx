'use client'

import { useRef, useState } from 'react'

import { GALLERY_AREAS, type GalleryArea, type ImageAsset } from '@/domain/content'
import type { Dictionary } from '@/i18n/dictionaries'
import { fill } from '@/lib/format'

import { SiteImage } from './SiteImage'

type Props = {
  images: (ImageAsset & { area?: GalleryArea })[]
  labels: Dictionary['gallery']
  filterable?: boolean
  className: string
  /** Extra class by position, to let some photos span more of the grid. */
  spans?: string[]
  sizes: string
}

/** Photo grid with an optional area filter and a full-screen viewer. */
export function Gallery({ images, labels, filterable, className, spans = [], sizes }: Props) {
  const [area, setArea] = useState<GalleryArea | null>(null)
  const [index, setIndex] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const shown = area ? images.filter((image) => image.area === area) : images
  const current = index === null ? undefined : shown[index]

  const open = (position: number) => {
    setIndex(position)
    dialog.current?.showModal()
  }
  const move = (step: number) =>
    setIndex((value) => (value === null ? null : (value + step + shown.length) % shown.length))

  const chip =
    'min-h-11 rounded-full border-2 border-ink px-5 font-semibold transition-colors hover:bg-surface-muted aria-pressed:bg-ink aria-pressed:text-white'
  const control =
    'flex size-12 items-center justify-center rounded-full bg-white text-ink hover:bg-surface-muted focus-visible:outline-white'

  return (
    <>
      {filterable ? (
        <div role="group" aria-label={labels.filter} className="mb-8 flex flex-wrap gap-2">
          <button
            type="button"
            className={chip}
            aria-pressed={area === null}
            onClick={() => setArea(null)}
          >
            {labels.all}
          </button>
          {GALLERY_AREAS.map((value) => (
            <button
              key={value}
              type="button"
              className={chip}
              aria-pressed={area === value}
              onClick={() => setArea(value)}
            >
              {labels.areas[value]}
            </button>
          ))}
        </div>
      ) : null}

      <ul className={className}>
        {shown.map((image, position) => (
          <li
            key={image.src}
            data-reveal=""
            style={{ '--i': position % 6 } as React.CSSProperties}
            className={spans[position]}
          >
            <button
              type="button"
              onClick={() => open(position)}
              aria-label={fill(labels.open, { alt: image.alt })}
              className="group block size-full cursor-zoom-in overflow-hidden rounded-3xl"
            >
              <SiteImage
                image={image}
                sizes={sizes}
                className="size-full object-cover transition-transform duration-700 ease-(--ease-out-soft) group-hover:scale-110 motion-reduce:transition-none"
                decorative
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={labels.viewer}
        onClose={() => setIndex(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') move(1)
          if (event.key === 'ArrowLeft') move(-1)
        }}
        className="m-auto max-h-dvh w-full max-w-5xl bg-night p-4 text-white backdrop:bg-night/90"
      >
        {current ? (
          <div className="flex flex-col gap-4">
            <SiteImage
              image={current}
              sizes="(min-width: 1024px) 1024px, 100vw"
              className="max-h-[75dvh] w-full rounded-sm object-contain"
            />
            <div className="flex items-center gap-3">
              <p className="mr-auto" aria-live="polite">
                {current.alt}
                <span className="block text-sm text-foam">
                  {fill(labels.position, { index: (index ?? 0) + 1, total: shown.length })}
                </span>
              </p>
              <button
                type="button"
                className={control}
                aria-label={labels.previous}
                onClick={() => move(-1)}
              >
                <Icon path="M15 5l-7 7 7 7" />
              </button>
              <button
                type="button"
                className={control}
                aria-label={labels.next}
                onClick={() => move(1)}
              >
                <Icon path="M9 5l7 7-7 7" />
              </button>
              <button
                type="button"
                className={control}
                aria-label={labels.close}
                onClick={() => dialog.current?.close()}
              >
                <Icon path="M6 6l12 12M18 6L6 18" />
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  )
}

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  )
}
