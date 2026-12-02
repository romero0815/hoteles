import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { PageHeader } from '@/components/PageHeader'
import { SearchResults } from '@/features/booking/components/SearchResults'
import { StaySearch } from '@/features/booking/components/StaySearch'
import { parseRoom, parseStay, type RawParams, stayQuery } from '@/features/booking/stayParams'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getHotel } from '@/lib/content'
import { localizedPath } from '@/lib/localePath'
import { bookingMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<RawParams> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return isLocale(locale) ? bookingMetadata(getDictionary(locale).booking.metaTitle) : {}
}

export default async function BookingPage({ params, searchParams }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dictionary = getDictionary(locale)
  const labels = dictionary.booking
  const query = await searchParams
  const stay = parseStay(query)
  const room = parseRoom(query)
  const { timeZone } = await getHotel(locale)
  const key = stay ? stayQuery(stay) : 'empty'

  return (
    <>
      <PageHeader title={labels.title} />
      <div className="mx-auto max-w-6xl px-4 pb-16">
        <div className="-mt-6">
          <StaySearch
            key={key}
            action={localizedPath(locale, 'booking')}
            labels={labels}
            timeZone={timeZone}
            initial={stay}
            room={room}
          />
        </div>
        <div className="mt-12">
          {stay ? (
            <Suspense
              key={key}
              fallback={
                <p role="status" className="text-lg text-ink-muted">
                  {labels.searching}
                </p>
              }
            >
              <SearchResults
                stay={stay}
                preferredRoom={room}
                locale={locale}
                dictionary={dictionary}
              />
            </Suspense>
          ) : (
            <p className="text-lg text-ink-muted">{labels.start}</p>
          )}
        </div>
      </div>
    </>
  )
}
