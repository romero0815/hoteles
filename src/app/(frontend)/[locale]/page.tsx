import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'

import { AreaMap } from '@/components/AreaMap'
import { ExperienceCard } from '@/components/ExperienceCard'
import { Gallery } from '@/components/Gallery'
import { RoomCard } from '@/components/RoomCard'
import { RoomCarousel } from '@/components/RoomCarousel'
import { About } from '@/components/sections/About'
import { Faq } from '@/components/sections/Faq'
import { FinalCta } from '@/components/sections/FinalCta'
import { Hero } from '@/components/sections/Hero'
import { Marquee } from '@/components/sections/Marquee'
import { Reviews } from '@/components/sections/Reviews'
import { Section } from '@/components/sections/Section'
import { StaySearch } from '@/features/booking/components/StaySearch'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import {
  getFaq,
  getGallery,
  getHotel,
  getPhotoCredits,
  getReviews,
  getRooms,
  getServices,
} from '@/lib/content'
import { getEnv } from '@/lib/env'
import { formatDistance, formatMoney } from '@/lib/format'
import { hotelJsonLd, serializeJsonLd } from '@/lib/jsonLd'
import { localizedPath } from '@/lib/localePath'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

const GALLERY_PREVIEW = 6
const STEPS_TO_SEA = 40

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const hotel = await getHotel(locale)
  return pageMetadata({
    locale,
    path: '',
    title: { absolute: `${hotel.name} | ${hotel.tagline}` },
    description: hotel.description,
    siteName: hotel.name,
    image: hotel.hero.image,
  })
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dictionary = getDictionary(locale)
  const [hotel, rooms, services, gallery, faq] = await Promise.all([
    getHotel(locale),
    getRooms(locale),
    getServices(locale),
    getGallery(locale),
    getFaq(locale),
  ])
  const [credits, reviews] = await Promise.all([getPhotoCredits(locale), getReviews(locale)])
  const experiences = services.filter(({ kind }) => kind === 'experience')
  const labels = dictionary.experiences
  const to = (path: string) => localizedPath(locale, path)
  const photo = (src: string) => gallery.find((image) => image.src.includes(src))
  // The three large photos of the area take turns in the opening scene.
  const slides = credits.map(({ image }) => image)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            hotelJsonLd({ baseUrl: getEnv().serverUrl, locale, hotel, rooms, dictionary }),
          ),
        }}
      />
      <Hero
        title={hotel.hero.title}
        subtitle={hotel.hero.subtitle}
        images={slides}
        labels={dictionary.home}
      >
        <StaySearch
          action={to('booking')}
          labels={dictionary.booking}
          timeZone={hotel.timeZone}
          variant="glass"
        />
      </Hero>

      <Marquee
        label={dictionary.home.marquee}
        items={services.map(({ name, image }) => ({ name, image }))}
      />

      <About
        hotel={hotel}
        dictionary={dictionary}
        locale={locale}
        stats={{
          rooms: rooms.reduce((sum, room) => sum + room.totalUnits, 0),
          steps: STEPS_TO_SEA,
          experiences: experiences.length,
        }}
      />

      <Section
        id="rooms"
        title={dictionary.home.rooms}
        intro={dictionary.rooms.intro}
        link={{ href: to('rooms'), label: dictionary.home.allRooms }}
        tone="night"
      >
        <RoomCarousel labels={dictionary.home}>
          {rooms.map((room, index) => (
            <RoomCard
              key={room.id}
              room={room}
              locale={locale}
              dictionary={dictionary}
              tone="night"
              index={index}
              sizes="(min-width: 1024px) 370px, (min-width: 640px) 46vw, 82vw"
            />
          ))}
        </RoomCarousel>
      </Section>

      <Section
        id="experiences"
        title={dictionary.home.experiences}
        link={{ href: to('experiences'), label: dictionary.home.allExperiences }}
      >
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {experiences.map((item, index) => (
            <li key={item.id} className={index % 2 ? 'lg:translate-y-12' : undefined}>
              <ExperienceCard
                service={item}
                index={index}
                sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw"
                detail={
                  typeof item.price === 'number'
                    ? `${formatMoney(item.price, locale)} ${labels.perPerson}`
                    : item.price === 'included'
                      ? labels.included
                      : labels.onSite
                }
              />
            </li>
          ))}
        </ul>
      </Section>

      <Reviews
        reviews={reviews}
        labels={dictionary.home.reviews}
        background={credits[1]?.image ?? hotel.hero.image}
      />

      <Section
        id="gallery"
        title={dictionary.home.gallery}
        link={{ href: to('gallery'), label: dictionary.home.allGallery }}
        tone="muted"
      >
        <Gallery
          images={gallery.slice(0, GALLERY_PREVIEW)}
          labels={dictionary.gallery}
          className="grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[14rem] sm:grid-cols-4"
          spans={['col-span-2 row-span-2', '', 'row-span-2', '', 'col-span-2', 'col-span-2']}
          sizes="(min-width: 640px) 50vw, 100vw"
        />
      </Section>

      <Section
        id="location"
        title={dictionary.home.location}
        link={{ href: to('location'), label: dictionary.home.allLocation }}
      >
        <div className="grid gap-10 lg:grid-cols-[7fr_4fr]">
          <div data-reveal="">
            <AreaMap hotelName={hotel.name} labels={dictionary.location} />
          </div>
          <div>
            <h3 className="display text-2xl">{dictionary.location.landmarks}</h3>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {hotel.landmarks.map((item, i) => (
                <li
                  key={item.id}
                  data-reveal=""
                  style={{ '--i': i } as CSSProperties}
                  className="flex justify-between gap-4 py-4 text-lg"
                >
                  <span>{item.name}</span>
                  <span className="font-semibold text-lagoon tabular-nums">
                    {formatDistance(item.distanceMeters, locale)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Faq title={dictionary.home.faq} items={faq} />

      <FinalCta
        title={dictionary.home.ctaTitle}
        body={dictionary.home.ctaBody}
        action={{ href: to('booking'), label: dictionary.booking.search }}
        images={[photo('hammock-garden'), photo('juice-beach'), photo('pier')].filter(
          (image) => image !== undefined,
        )}
      />
    </>
  )
}
