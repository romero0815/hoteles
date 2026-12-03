import { cache } from 'react'

import { photoCredits } from '@/data/dummy/credits'
import { faq } from '@/data/dummy/faq'
import { gallery } from '@/data/dummy/gallery'
import { hotel } from '@/data/dummy/hotel'
import { images } from '@/data/dummy/images'
import { reviews } from '@/data/dummy/reviews'
import { rooms } from '@/data/dummy/rooms'
import { services } from '@/data/dummy/services'
import type { DummyImage, DummyRoom, LocalizedText } from '@/data/dummy/types'
import type { GalleryImage, Hotel, ImageAsset, RoomType, Service } from '@/domain/content'
import type { Locale } from '@/i18n/config'

/**
 * The only way pages read content. Phase 2 rewrites these functions on top of
 * the CMS and keeps their signatures: they are already async and return domain
 * types, so no page or component changes.
 */

const text = (value: LocalizedText, locale: Locale): string => value[locale]?.trim() || value.es

const asset = ({ image, alt }: DummyImage, locale: Locale): ImageAsset => ({
  ...images[image],
  alt: text(alt, locale),
})

const toRoom = (room: DummyRoom, locale: Locale): RoomType => ({
  ...room,
  name: text(room.name, locale),
  summary: text(room.summary, locale),
  bed: text(room.bed, locale),
  description: room.description.map((paragraph) => text(paragraph, locale)),
  images: room.images.map((image) => asset(image, locale)),
})

export const getHotel = cache(async (locale: Locale): Promise<Hotel> => ({
  ...hotel,
  tagline: text(hotel.tagline, locale),
  description: text(hotel.description, locale),
  hero: {
    title: text(hotel.hero.title, locale),
    subtitle: text(hotel.hero.subtitle, locale),
    image: asset(hotel.hero.image, locale),
  },
  about: {
    title: text(hotel.about.title, locale),
    paragraphs: hotel.about.paragraphs.map((paragraph) => text(paragraph, locale)),
    image: asset(hotel.about.image, locale),
  },
  highlights: hotel.highlights.map(({ title, description }) => ({
    title: text(title, locale),
    description: text(description, locale),
  })),
  contact: { ...hotel.contact, whatsappMessage: text(hotel.contact.whatsappMessage, locale) },
  landmarks: hotel.landmarks.map((item) => ({ ...item, name: text(item.name, locale) })),
  routes: hotel.routes.map((item) => ({
    ...item,
    name: text(item.name, locale),
    description: text(item.description, locale),
  })),
}))

export const getRooms = cache(async (locale: Locale): Promise<RoomType[]> =>
  rooms.map((room) => toRoom(room, locale)),
)

export const getRoomBySlug = cache(
  async (locale: Locale, slug: string): Promise<RoomType | null> =>
    (await getRooms(locale)).find((room) => room.slug === slug) ?? null,
)

export const getRoomSlugs = cache(async (): Promise<string[]> => rooms.map(({ slug }) => slug))

export const getServices = cache(async (locale: Locale): Promise<Service[]> =>
  services.map((service) => ({
    ...service,
    name: text(service.name, locale),
    description: text(service.description, locale),
    schedule: service.schedule ? text(service.schedule, locale) : null,
    image: service.image ? asset(service.image, locale) : null,
  })),
)

export const getGallery = cache(async (locale: Locale): Promise<GalleryImage[]> =>
  gallery.map((item) => ({ ...asset(item, locale), area: item.area })),
)

export const getFaq = cache(
  async (locale: Locale): Promise<{ id: string; question: string; answer: string }[]> =>
    faq.map(({ id, question, answer }) => ({
      id,
      question: text(question, locale),
      answer: text(answer, locale),
    })),
)

export type PhotoCredit = {
  image: ImageAsset
  place: string
  author: string
  license: string
  licenseUrl: string
  source: string
}

export const getPhotoCredits = cache(async (locale: Locale): Promise<PhotoCredit[]> =>
  photoCredits.map((credit) => ({
    ...credit,
    image: { ...images[credit.image], alt: text(credit.place, locale) },
    place: text(credit.place, locale),
  })),
)

export type Review = { id: string; author: string; origin: string; rating: number; text: string }

/** Example comments (dummy): never published as structured review data. */
export const getReviews = cache(async (locale: Locale): Promise<Review[]> =>
  reviews.map((review) => ({
    ...review,
    origin: text(review.origin, locale),
    text: text(review.text, locale),
  })),
)
