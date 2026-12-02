/** Content already resolved to one language. No framework or data-source types here (H-03). */
export type ImageAsset = { src: string; width: number; height: number; alt: string }

export const AMENITIES = [
  'airConditioning',
  'ceilingFan',
  'wifi',
  'privateBathroom',
  'bathtub',
  'balcony',
  'seaView',
  'hammock',
  'minibar',
  'safe',
  'livingArea',
  'breakfast',
] as const
export type Amenity = (typeof AMENITIES)[number]

export const GALLERY_AREAS = ['beach', 'pools', 'rooms', 'dining', 'common', 'experiences'] as const
export type GalleryArea = (typeof GALLERY_AREAS)[number]

/** Yearly season: `from` and `to` are inclusive `MM-DD`, and may cross the year end. */
export type SeasonRate = { from: string; to: string; price: number }

/** Whole Colombian pesos per room and night (H-08). Season beats weekend, weekend beats base. */
export type RoomRates = { base: number; weekend: number; seasons: readonly SeasonRate[] }

export type RoomCapacity = { maxAdults: number; maxChildren: number; maxGuests: number }

export type RoomType = RoomCapacity & {
  id: string
  slug: string
  name: string
  summary: string
  description: string[]
  bed: string
  sizeM2: number
  totalUnits: number
  rates: RoomRates
  amenities: readonly Amenity[]
  images: ImageAsset[]
  isFeatured: boolean
}

export type Service = {
  id: string
  kind: 'service' | 'experience'
  name: string
  description: string
  schedule: string | null
  /** Whole COP per person, free for guests, or paid as consumed. */
  price: number | 'included' | 'onSite'
  image: ImageAsset | null
}

export type GalleryImage = ImageAsset & { area: GalleryArea }

export type Landmark = { id: string; name: string; distanceMeters: number }
export type Route = { id: string; name: string; description: string }

export type Hotel = {
  name: string
  tagline: string
  description: string
  hero: { title: string; subtitle: string; image: ImageAsset }
  about: { title: string; paragraphs: string[]; image: ImageAsset }
  highlights: { title: string; description: string }[]
  timeZone: string
  checkInTime: string
  checkOutTime: string
  contact: { phone: string; email: string; whatsappNumber: string; whatsappMessage: string }
  location: {
    street: string
    city: string
    region: string
    country: string
    latitude: number
    longitude: number
    mapsUrl: string
  }
  landmarks: Landmark[]
  routes: Route[]
  social: { name: string; url: string }[]
}
