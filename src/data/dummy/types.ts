import type {
  GalleryArea,
  Hotel,
  ImageAsset,
  Landmark,
  RoomType,
  Route,
  Service,
} from '@/domain/content'

import type { images } from './images'

/** Spanish is mandatory; English falls back to Spanish. */
export type LocalizedText = { es: string; en?: string }

export type DummyImage = { image: keyof typeof images; alt: LocalizedText }

/** Same shape as the domain type with its texts still in every language. */
type Localize<T, K extends keyof T> = Omit<T, K> & { [P in K]: LocalizedText }

export type DummyRoom = Omit<
  Localize<RoomType, 'name' | 'summary' | 'bed'>,
  'description' | 'images'
> & { description: LocalizedText[]; images: DummyImage[] }

export type DummyService = Omit<Service, 'name' | 'description' | 'schedule' | 'image'> & {
  name: LocalizedText
  description: LocalizedText
  schedule: LocalizedText | null
  image: DummyImage | null
}

export type DummyGalleryImage = DummyImage & { area: GalleryArea }

export type DummyHotel = Pick<
  Hotel,
  'name' | 'timeZone' | 'checkInTime' | 'checkOutTime' | 'location' | 'social'
> & {
  tagline: LocalizedText
  description: LocalizedText
  hero: { title: LocalizedText; subtitle: LocalizedText; image: DummyImage }
  about: { title: LocalizedText; paragraphs: LocalizedText[]; image: DummyImage }
  highlights: { title: LocalizedText; description: LocalizedText }[]
  contact: Omit<Hotel['contact'], 'whatsappMessage'> & { whatsappMessage: LocalizedText }
  landmarks: Localize<Landmark, 'name'>[]
  routes: Localize<Route, 'name' | 'description'>[]
}

export type { ImageAsset }
