'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

type Props = { text: string; action: { href: string; label: string } }

/** Booking always at hand on phones, except inside the booking flow itself. */
export function StickyBookBar({ text, action }: Props) {
  const pathname = usePathname()
  if (pathname.includes('/booking')) return null
  return (
    <div className="fixed inset-x-3 bottom-3 z-20 flex items-center justify-between gap-3 rounded-full bg-night/90 py-2 pr-2 pl-5 text-white shadow-2xl backdrop-blur-xl lg:hidden">
      <p className="text-sm font-semibold">{text}</p>
      <Link
        href={action.href}
        className="flex min-h-11 items-center rounded-full bg-accent px-5 font-semibold text-accent-ink"
      >
        {action.label}
      </Link>
    </div>
  )
}
