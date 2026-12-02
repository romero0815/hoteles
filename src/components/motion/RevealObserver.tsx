'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Marks `[data-reveal]` elements as shown when they scroll into view. It runs
 * again after each navigation; without JavaScript nothing is ever hidden.
 */
export function RevealObserver() {
  const pathname = usePathname()

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-shown', '')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )
    const observe = () =>
      document
        .querySelectorAll('[data-reveal]:not([data-shown])')
        .forEach((element) => observer.observe(element))
    observe()
    // Results and filtered lists appear after the first render.
    const mutations = new MutationObserver(observe)
    mutations.observe(document.body, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      mutations.disconnect()
    }
  }, [pathname])

  return null
}
