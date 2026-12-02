import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Gallery } from '@/components/Gallery'
import { PageHeader } from '@/components/PageHeader'
import { RoomCard } from '@/components/RoomCard'
import { Section } from '@/components/sections/Section'
import { StaySearch } from '@/features/booking/components/StaySearch'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getHotel, getRoomBySlug, getRooms, getRoomSlugs } from '@/lib/content'
import { fill, formatMoney } from '@/lib/format'
import { localizedPath } from '@/lib/localePath'
import { pageMetadata, roomPath } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  return (await getRoomSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const [hotel, room] = await Promise.all([getHotel(locale), getRoomBySlug(locale, slug)])
  if (!room) return {}
  return pageMetadata({
    locale,
    path: roomPath(slug),
    title: room.name,
    description: room.summary,
    siteName: hotel.name,
    image: room.images[0] ?? hotel.hero.image,
  })
}

export default async function RoomPage({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const [hotel, room, rooms] = await Promise.all([
    getHotel(locale),
    getRoomBySlug(locale, slug),
    getRooms(locale),
  ])
  if (!room) notFound()
  const dictionary = getDictionary(locale)
  const labels = dictionary.rooms
  const [season] = room.rates.seasons
  const prices = [
    [labels.rateBase, room.rates.base],
    [labels.rateWeekend, room.rates.weekend],
    ...(season ? [[labels.rateSeason, season.price] as const] : []),
  ] as const
  const details = [
    [labels.bed, room.bed],
    [labels.size, `${room.sizeM2} m²`],
    [
      labels.capacity,
      fill(labels.capacityValue, { guests: room.maxGuests, adults: room.maxAdults }),
    ],
  ] as const

  return (
    <>
      <PageHeader title={room.name} intro={room.summary} image={room.images[0]} />
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-20">
        <div data-reveal="">
          <Gallery
            images={room.images}
            labels={dictionary.gallery}
            className={
              room.images.length > 2
                ? 'grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[15rem] sm:grid-cols-3'
                : 'grid auto-rows-[16rem] gap-3 sm:auto-rows-[30.75rem] sm:grid-cols-[2fr_1fr]'
            }
            spans={room.images.length > 2 ? ['col-span-2 row-span-2'] : []}
            sizes="(min-width: 640px) 66vw, 100vw"
          />
        </div>

        <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-[7fr_5fr]">
          <div>
            <div className="max-w-prose space-y-4 text-lg leading-relaxed">
              {room.description.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <h2 className="mt-10 text-3xl">{labels.amenities}</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {room.amenities.map((amenity) => (
                <li key={amenity} className="rounded-full bg-surface-muted px-4 py-2">
                  {dictionary.amenities[amenity]}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-3xl">{labels.details}</h2>
            <dl className="mt-4 space-y-3">
              {details.map(([term, value]) => (
                <div key={term} className="flex justify-between gap-6">
                  <dt className="text-ink-muted">{term}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <h2 className="mt-10 text-3xl">{labels.rates}</h2>
            <dl className="mt-4 space-y-3">
              {prices.map(([term, value]) => (
                <div key={term} className="flex justify-between gap-6">
                  <dt className="text-ink-muted">{term}</dt>
                  <dd className="font-bold tabular-nums">{formatMoney(value, locale)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-sm text-ink-muted">
              {fill(labels.schedule, {
                checkIn: hotel.checkInTime,
                checkOut: hotel.checkOutTime,
              })}
            </p>
          </div>
        </div>
      </div>

      <section aria-labelledby="book-title" className="bg-night text-white">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 id="book-title" className="mb-6 text-3xl">
            {fill(labels.book, { name: room.name })}
          </h2>
          <StaySearch
            action={localizedPath(locale, 'booking')}
            labels={dictionary.booking}
            timeZone={hotel.timeZone}
            room={room.slug}
          />
        </div>
      </section>

      <Section id="others" title={labels.others}>
        <ul className="grid gap-8 md:grid-cols-3">
          {rooms
            .filter((other) => other.id !== room.id)
            .map((other) => (
              <li key={other.id}>
                <RoomCard
                  room={other}
                  locale={locale}
                  dictionary={dictionary}
                  sizes="(min-width: 768px) 33vw, 100vw"
                />
              </li>
            ))}
        </ul>
      </Section>
    </>
  )
}
