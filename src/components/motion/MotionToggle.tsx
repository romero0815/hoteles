'use client'

import { useState } from 'react'

type Props = { labels: { pause: string; play: string }; className?: string }

/** Pauses every looping animation of the page (slideshow, marquee, floating chips). */
export function MotionToggle({ labels, className }: Props) {
  const [paused, setPaused] = useState(false)
  const toggle = () => {
    const next = !paused
    setPaused(next)
    if (next) document.documentElement.dataset.motion = 'paused'
    else delete document.documentElement.dataset.motion
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={paused}
      className={`flex size-11 items-center justify-center rounded-full bg-night/60 text-white backdrop-blur-md hover:bg-night ${className ?? ''}`}
    >
      <span className="sr-only">{paused ? labels.play : labels.pause}</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="currentColor">
        {paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h4v14H7zM13 5h4v14h-4z" />}
      </svg>
    </button>
  )
}
