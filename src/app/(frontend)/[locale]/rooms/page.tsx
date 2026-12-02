import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PageHeader } from '@/components/PageHeader'
import { RoomCatalog } from '@/components/RoomCatalog'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getHotel, getRooms } from '@/lib/content'
import { fill } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { rooms } = getDictionary(locale)
  const hotel = await getHotel(locale)
  return pageMetadata({
    locale,
    path: 'rooms',
    title: rooms.title,
    description: fill(rooms.metaDescription, { name: hotel.name }),
    siteName: hotel.name,
    image: hotel.hero.image,
  })
}

export default async function RoomsPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dictionary = getDictionary(locale)
  const rooms = await getRooms(locale)
  return (
    <>
      <PageHeader
        title={dictionary.rooms.title}
        intro={dictionary.rooms.intro}
        image={rooms[2]?.images[0]}
      />
      <div className="mx-auto max-w-6xl px-4 py-16">
        <RoomCatalog rooms={rooms} locale={locale} dictionary={dictionary} />
      </div>
    </>
  )
}
