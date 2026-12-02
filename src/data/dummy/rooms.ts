import type { DummyRoom } from './types'

/** Simulated prices in whole COP. High season: 15 December to 20 January. */
const highSeason = (price: number) => [{ from: '12-15', to: '01-20', price }]

export const rooms: DummyRoom[] = [
  {
    id: 'brisa',
    slug: 'brisa',
    name: { es: 'Habitación Brisa', en: 'Brisa Room' },
    summary: {
      es: 'Luminosa y fresca, con ventanas al jardín.',
      en: 'Bright and cool, with windows onto the garden.',
    },
    description: [
      {
        es: 'Dos ventanales dejan entrar la brisa de la tarde y la luz del jardín. Es la habitación más tranquila de la casa, lejos de la piscina y del restaurante.',
        en: 'Two large windows let in the afternoon breeze and the garden light. It is the quietest room in the house, away from the pool and the restaurant.',
      },
    ],
    bed: { es: 'Cama queen', en: 'Queen bed' },
    sizeM2: 24,
    totalUnits: 6,
    maxAdults: 2,
    maxChildren: 0,
    maxGuests: 2,
    rates: { base: 380_000, weekend: 440_000, seasons: highSeason(560_000) },
    amenities: ['airConditioning', 'wifi', 'privateBathroom', 'safe', 'breakfast'],
    images: [
      {
        image: 'room-brisa',
        alt: {
          es: 'Habitación clara con cama queen y cortinas blancas',
          en: 'Bright room with a queen bed and white curtains',
        },
      },
      {
        image: 'bathroom-white',
        alt: {
          es: 'Baño blanco con bañera y una planta',
          en: 'White bathroom with tub and a plant',
        },
      },
      {
        image: 'linen',
        alt: { es: 'Sábanas y almohadas blancas', en: 'White sheets and pillows' },
      },
    ],
    isFeatured: true,
  },
  {
    id: 'ceiba',
    slug: 'ceiba',
    name: { es: 'Habitación Ceiba', en: 'Ceiba Room' },
    summary: {
      es: 'Madera de piso a techo y luz cálida.',
      en: 'Wood from floor to ceiling and warm light.',
    },
    description: [
      {
        es: 'Paredes de madera, luz indirecta y un ventanal del ancho de la cama. Admite una cama adicional para un niño.',
        en: 'Wooden walls, indirect light and a window as wide as the bed. It fits an extra bed for one child.',
      },
    ],
    bed: { es: 'Cama queen', en: 'Queen bed' },
    sizeM2: 28,
    totalUnits: 4,
    maxAdults: 2,
    maxChildren: 1,
    maxGuests: 3,
    rates: { base: 460_000, weekend: 530_000, seasons: highSeason(680_000) },
    amenities: ['airConditioning', 'wifi', 'privateBathroom', 'minibar', 'safe', 'breakfast'],
    images: [
      {
        image: 'room-ceiba',
        alt: {
          es: 'Habitación revestida en madera con un ventanal',
          en: 'Wood-panelled room with a large window',
        },
      },
      {
        image: 'bathroom-light',
        alt: {
          es: 'Baño luminoso con ventana y bañera',
          en: 'Bright bathroom with window and tub',
        },
      },
    ],
    isFeatured: true,
  },
  {
    id: 'horizonte',
    slug: 'horizonte',
    name: { es: 'Suite Horizonte', en: 'Horizonte Suite' },
    summary: {
      es: 'Balcón privado con el mar enfrente.',
      en: 'Private balcony facing the sea.',
    },
    description: [
      {
        es: 'Las puertas del balcón se abren de par en par sobre el mar. Tiene sofá, escritorio y acceso a la terraza del segundo piso.',
        en: 'The balcony doors open wide onto the sea. It has a sofa, a desk and access to the second-floor terrace.',
      },
      {
        es: 'Solo hay tres, y son las primeras en ocuparse.',
        en: 'There are only three, and they are the first to fill up.',
      },
    ],
    bed: { es: 'Cama king y sofá cama', en: 'King bed and sofa bed' },
    sizeM2: 38,
    totalUnits: 3,
    maxAdults: 3,
    maxChildren: 2,
    maxGuests: 4,
    rates: { base: 690_000, weekend: 780_000, seasons: highSeason(980_000) },
    amenities: [
      'airConditioning',
      'wifi',
      'privateBathroom',
      'balcony',
      'seaView',
      'minibar',
      'safe',
      'breakfast',
    ],
    images: [
      {
        image: 'room-horizonte',
        alt: {
          es: 'Suite con el balcón abierto hacia el mar',
          en: 'Suite with its balcony open to the sea',
        },
      },
      {
        image: 'terrace-sea',
        alt: {
          es: 'Terraza blanca con sofás y vista al mar',
          en: 'White terrace with sofas and a sea view',
        },
      },
      {
        image: 'bathroom-light',
        alt: {
          es: 'Baño luminoso con ventana y bañera',
          en: 'Bright bathroom with window and tub',
        },
      },
    ],
    isFeatured: true,
  },
  {
    id: 'manglar',
    slug: 'manglar',
    name: { es: 'Suite Manglar', en: 'Manglar Suite' },
    summary: {
      es: 'Dos ambientes para viajar en familia.',
      en: 'Two spaces for family trips.',
    },
    description: [
      {
        es: 'Un dormitorio y una sala separada con sofás que se convierten en camas. Es la más amplia de la casa y duerme hasta cinco personas.',
        en: 'A bedroom and a separate living area whose sofas become beds. It is the largest in the house and sleeps up to five.',
      },
    ],
    bed: { es: 'Cama king y dos sofás cama', en: 'King bed and two sofa beds' },
    sizeM2: 52,
    totalUnits: 2,
    maxAdults: 4,
    maxChildren: 3,
    maxGuests: 5,
    rates: { base: 820_000, weekend: 930_000, seasons: highSeason(1_180_000) },
    amenities: [
      'airConditioning',
      'ceilingFan',
      'wifi',
      'privateBathroom',
      'bathtub',
      'livingArea',
      'minibar',
      'safe',
      'breakfast',
    ],
    images: [
      {
        image: 'room-manglar',
        alt: {
          es: 'Suite amplia con cama king y sala al fondo',
          en: 'Spacious suite with a king bed and a living area behind',
        },
      },
      {
        image: 'bathroom-light',
        alt: {
          es: 'Baño luminoso con ventana y bañera',
          en: 'Bright bathroom with window and tub',
        },
      },
    ],
    isFeatured: false,
  },
]
