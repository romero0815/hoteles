import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PageHeader } from '@/components/PageHeader'
import { secondaryButton } from '@/components/ui/styles'
import { findReservation } from '@/features/booking'
import { StaySummary } from '@/features/booking/components/StaySummary'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getHotel, getRooms } from '@/lib/content'
import { fill } from '@/lib/format'
import { localizedPath } from '@/lib/localePath'
import { bookingMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; code: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return isLocale(locale) ? bookingMetadata(getDictionary(locale).booking.confirmedTitle) : {}
}

export default async function ConfirmationPage({ params }: Props) {
  const { locale, code } = await params
  if (!isLocale(locale)) notFound()
  const dictionary = getDictionary(locale)
  const labels = dictionary.booking
  const reservation = await findReservation(code)
  const room = (await getRooms(locale)).find(({ id }) => id === reservation?.roomTypeId)
  const again = (
    <Link href={localizedPath(locale, 'booking')} className={secondaryButton}>
      {labels.newSearch}
    </Link>
  )

  if (!reservation || !room) {
    return (
      <>
        <PageHeader title={labels.unknownTitle} intro={labels.unknownBody} />
        <div className="mx-auto max-w-6xl px-4 py-12">{again}</div>
      </>
    )
  }

  const hotel = await getHotel(locale)
  return (
    <>
      <PageHeader title={labels.confirmedTitle} intro={labels.demo} />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="max-w-xl">
          <p className="text-ink-muted">{labels.code}</p>
          <p className="font-display text-4xl tracking-wide" data-testid="booking-code">
            {reservation.code}
          </p>
          <p className="mt-2 mb-8">{labels.keepCode}</p>
          <StaySummary
            stay={reservation}
            roomName={room.name}
            price={reservation}
            locale={locale}
            dictionary={dictionary}
          />
          <p className="mt-6 mb-8 text-ink-muted">
            {fill(dictionary.rooms.schedule, {
              checkIn: hotel.checkInTime,
              checkOut: hotel.checkOutTime,
            })}
          </p>
          {again}
        </div>
      </div>
    </>
  )
}
