'use client'

import { useEffect, useRef, useState } from 'react'

type Props = { value: number; locale: string }

const DURATION_MS = 1400

/** Counts up from zero the first time it is seen. Screen readers get the final value. */
export function CountUp({ value, locale }: Props) {
  const [shown, setShown] = useState(value)
  const element = useRef<HTMLSpanElement>(null)
  const format = (n: number) => new Intl.NumberFormat(locale).format(n)

  useEffect(() => {
    const node = element.current
    if (!node || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / DURATION_MS)
        setShown(Math.round(value * (1 - (1 - progress) ** 3)))
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])

  return (
    <span ref={element} className="tabular-nums">
      <span aria-hidden="true">{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  )
}
