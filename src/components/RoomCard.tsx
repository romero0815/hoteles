import Link from 'next/link'
import type { CSSProperties } from 'react'

import type { RoomType } from '@/domain/content'
import { lowestPrice } from '@/domain/pricing'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { formatMoney, plural } from '@/lib/format'
import { localizedPath } from '@/lib/localePath'
import { roomPath } from '@/lib/seo'

import { SiteImage } from './SiteImage'
import { glassBadge } from './ui/styles'

type Props = {
  room: RoomType
  locale: Locale
  dictionary: Dictionary
  sizes: string
  headingLevel?: 'h2' | 'h3'
  tone?: 'light' | 'night'
  index?: number
}

/** Tall photo card; the whole card opens the room through its single link. */
export function RoomCard({
  room,
  locale,
  dictionary,
  sizes,
  headingLevel: Heading = 'h3',
  tone = 'light',
  index = 0,
}: Props) {
  const [image] = room.images
  const night = tone === 'night'
  return (
    <article
      data-reveal=""
      style={{ '--i': index } as CSSProperties}
      className={`group relative h-full overflow-hidden rounded-[2rem] transition-[translate,box-shadow] duration-500 ease-(--ease-out-soft) hover:-translate-y-1.5 ${night ? 'bg-night-soft text-white hover:shadow-[0_24px_60px_-20px_rgb(242_89_59/0.45)]' : 'bg-surface-muted text-ink hover:shadow-[0_24px_60px_-24px_rgb(11_31_42/0.45)]'}`}
    >
      {image ? (
        <div className="relative overflow-hidden">
          <SiteImage
            image={image}
            sizes={sizes}
            className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-(--ease-out-soft) group-hover:scale-[1.06] motion-reduce:transition-none"
          />
          <p className={`${glassBadge} absolute top-4 left-4`}>
            {plural(room.maxGuests, dictionary.booking.guestOne, dictionary.booking.guestMany)}
          </p>
          <p className="absolute right-4 bottom-4 rounded-full bg-mango px-4 py-1.5 font-semibold text-night shadow-lg">
            {dictionary.rooms.from}{' '}
            <span className="tabular-nums">{formatMoney(lowestPrice(room.rates), locale)}</span>
          </p>
        </div>
      ) : null}
      <div className="p-6">
        <Heading className="display text-3xl">
          <Link
            href={localizedPath(locale, roomPath(room.slug))}
            className="rounded after:absolute after:inset-0 after:rounded-[2rem]"
          >
            {room.name}
          </Link>
        </Heading>
        <p className={`mt-2 ${night ? 'text-foam' : 'text-ink-muted'}`}>{room.summary}</p>
        <p className={`mt-4 text-sm ${night ? 'text-foam' : 'text-ink-muted'}`}>
          {room.bed} · {room.sizeM2} m² · {dictionary.rooms.perNight}
        </p>
      </div>
    </article>
  )
}
