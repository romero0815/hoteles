import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { PageHeader } from '@/components/PageHeader'
import { SiteImage } from '@/components/SiteImage'
import { textLink } from '@/components/ui/styles'
import { search } from '@/features/booking'
import { CheckoutForm } from '@/features/booking/components/CheckoutForm'
import { StaySummary } from '@/features/booking/components/StaySummary'
import { parseRoom, parseStay, type RawParams, stayQuery } from '@/features/booking/stayParams'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { localizedPath } from '@/lib/localePath'
import { bookingMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<RawParams> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return isLocale(locale) ? bookingMetadata(getDictionary(locale).booking.checkoutTitle) : {}
}

export default async function CheckoutPage({ params, searchParams }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dictionary = getDictionary(locale)
  const labels = dictionary.booking
  const query = await searchParams
  const stay = parseStay(query)
  const bookingHref = localizedPath(locale, 'booking')
  if (!stay) redirect(bookingHref)

  const slug = parseRoom(query)
  const searchHref = `${bookingHref}?${stayQuery(stay, slug)}`
  const result = await search(stay, locale)
  const offer = result.ok ? result.available.find(({ room }) => room.slug === slug) : undefined
  // Invalid, sold out or unknown: the results page explains it and offers other rooms.
  if (!offer) redirect(searchHref)
  const { room, price } = offer
  const [image] = room.images

  return (
    <>
      <PageHeader title={labels.checkoutTitle} intro={labels.demo} />
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-12 px-4 py-12 lg:grid-cols-[7fr_5fr]">
        <section aria-labelledby="stay-title" className="lg:order-last">
          <h2 id="stay-title" className="mb-4 text-2xl">
            {labels.yourStay}
          </h2>
          {image ? (
            <SiteImage
              image={image}
              sizes="(min-width: 1024px) 440px, 100vw"
              className="mb-5 aspect-[2/1] w-full rounded-sm object-cover"
            />
          ) : null}
          <StaySummary
            stay={stay}
            roomName={room.name}
            price={price}
            locale={locale}
            dictionary={dictionary}
          />
          <p className="mt-5">
            <Link href={searchHref} className={textLink}>
              {labels.changeStay}
            </Link>
          </p>
        </section>
        <section aria-labelledby="guest-title">
          <h2 id="guest-title" className="mb-4 text-2xl">
            {labels.guest}
          </h2>
          <CheckoutForm
            stay={stay}
            room={{ slug: room.slug, name: room.name }}
            total={price.total}
            requestId={crypto.randomUUID()}
            searchHref={searchHref}
            locale={locale}
            labels={labels}
          />
        </section>
      </div>
    </>
  )
}
