import type { Hotel, RoomType } from '@/domain/content'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { phoneHref } from '@/lib/links'
import { localizedPath } from '@/lib/localePath'

type Input = {
  baseUrl: string
  locale: Locale
  hotel: Hotel
  rooms: readonly RoomType[]
  dictionary: Dictionary
}

/** schema.org `Hotel` for the home page. */
export function hotelJsonLd({ baseUrl, locale, hotel, rooms, dictionary }: Input) {
  const url = (path: string) => new URL(path, baseUrl).toString()
  return {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    name: hotel.name,
    description: hotel.description,
    url: url(localizedPath(locale)),
    image: url(hotel.hero.image.src),
    telephone: phoneHref(hotel.contact.phone)?.replace(/^tel:/, ''),
    email: hotel.contact.email,
    checkinTime: hotel.checkInTime,
    checkoutTime: hotel.checkOutTime,
    numberOfRooms: rooms.reduce((sum, room) => sum + room.totalUnits, 0),
    address: {
      '@type': 'PostalAddress',
      streetAddress: hotel.location.street,
      addressLocality: hotel.location.city,
      addressRegion: hotel.location.region,
      addressCountry: hotel.location.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: hotel.location.latitude,
      longitude: hotel.location.longitude,
    },
    containsPlace: rooms.map((room) => ({
      '@type': 'HotelRoom',
      name: room.name,
      description: room.summary,
      url: url(localizedPath(locale, `rooms/${room.slug}`)),
      occupancy: { '@type': 'QuantitativeValue', maxValue: room.maxGuests },
      amenityFeature: room.amenities.map((amenity) => ({
        '@type': 'LocationFeatureSpecification',
        name: dictionary.amenities[amenity],
        value: true,
      })),
    })),
  }
}

/** JSON for a `<script type="application/ld+json">`; `<` is escaped so content cannot close the tag. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}
