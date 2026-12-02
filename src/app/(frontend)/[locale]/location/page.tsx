import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { AreaMap } from '@/components/AreaMap'
import { ContactDetails } from '@/components/ContactDetails'
import { PageHeader } from '@/components/PageHeader'
import { primaryButton, secondaryButton } from '@/components/ui/styles'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getHotel } from '@/lib/content'
import { fill, formatDistance } from '@/lib/format'
import { whatsappHref } from '@/lib/links'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { location } = getDictionary(locale)
  const hotel = await getHotel(locale)
  return pageMetadata({
    locale,
    path: 'location',
    title: location.title,
    description: fill(location.metaDescription, { name: hotel.name }),
    siteName: hotel.name,
    image: hotel.hero.image,
  })
}

export default async function LocationPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dictionary = getDictionary(locale)
  const labels = dictionary.location
  const hotel = await getHotel(locale)
  const whatsapp = whatsappHref(hotel.contact.whatsappNumber, hotel.contact.whatsappMessage)

  return (
    <>
      <PageHeader title={labels.title} intro={hotel.tagline} image={hotel.hero.image} />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <AreaMap hotelName={hotel.name} labels={labels} />
        <a
          href={hotel.location.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${secondaryButton} mt-4`}
        >
          {labels.openMaps}
        </a>

        <div className="mt-16 grid gap-x-16 gap-y-12 lg:grid-cols-[7fr_4fr]">
          <section aria-labelledby="routes-title">
            <h2 id="routes-title" className="text-4xl">
              {labels.routes}
            </h2>
            <ul className="mt-6 space-y-6">
              {hotel.routes.map((route) => (
                <li key={route.id}>
                  <h3 className="display text-2xl">{route.name}</h3>
                  <p className="mt-1 max-w-prose">{route.description}</p>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="landmarks-title">
            <h2 id="landmarks-title" className="text-4xl">
              {labels.landmarks}
            </h2>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {hotel.landmarks.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 py-3">
                  <span>{item.name}</span>
                  <span className="text-ink-muted tabular-nums">
                    {formatDistance(item.distanceMeters, locale)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="contact-title" className="mt-16 border-t border-line pt-12">
          <h2 id="contact-title" className="mb-6 text-4xl">
            {labels.contact}
          </h2>
          <ContactDetails hotel={hotel} dictionary={dictionary} />
          {whatsapp ? (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={`${primaryButton} mt-8`}
            >
              {dictionary.contact.whatsapp}
            </a>
          ) : null}
        </section>
      </div>
    </>
  )
}
