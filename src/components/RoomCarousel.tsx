'use client'

import { type ReactNode, useRef } from 'react'

type Props = { labels: { previous: string; next: string }; children: ReactNode[] }

/** Horizontal scroll-snap row with arrow buttons; touch and keyboard scroll work too. */
export function RoomCarousel({ labels, children }: Props) {
  const track = useRef<HTMLUListElement>(null)
  const move = (direction: 1 | -1) => {
    const node = track.current
    if (!node) return
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
    node.scrollBy({
      left: direction * node.clientWidth * 0.8,
      behavior: smooth ? 'smooth' : 'auto',
    })
  }
  const arrow =
    'flex size-12 items-center justify-center rounded-full bg-coral text-night shadow-lg transition-transform duration-300 ease-(--ease-spring) hover:scale-110'
  return (
    <div>
      <ul
        ref={track}
        className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-4 px-4 pb-4"
      >
        {children.map((child, i) => (
          <li
            key={i}
            className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[calc((100%-2.5rem)/3)]"
          >
            {child}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          className={arrow}
          aria-label={labels.previous}
          onClick={() => move(-1)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button type="button" className={arrow} aria-label={labels.next} onClick={() => move(1)}>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
