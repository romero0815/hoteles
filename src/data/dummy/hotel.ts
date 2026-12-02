import type { DummyHotel } from './types'

/** Fictional hotel. Phone, email and links are placeholders that reach nobody. */
export const hotel = {
  name: 'Casa Salobre',
  tagline: { es: 'Hotel boutique frente al mar Caribe', en: 'Boutique hotel on the Caribbean Sea' },
  description: {
    es: 'Quince habitaciones entre el manglar y la playa, en el Caribe colombiano. Piscina de patio, cocina de mar y hamacas con vista al muelle.',
    en: 'Fifteen rooms between the mangrove and the beach on the Colombian Caribbean. Courtyard pool, seafood kitchen and hammocks overlooking the pier.',
  },
  hero: {
    title: {
      es: 'El mar empieza donde termina el jardín',
      en: 'The sea starts where the garden ends',
    },
    subtitle: {
      es: 'Quince habitaciones, un muelle y una playa tranquila en el Caribe colombiano.',
      en: 'Fifteen rooms, one pier and a quiet beach on the Colombian Caribbean.',
    },
    image: {
      image: 'hero-palomino',
      alt: {
        es: 'Huellas en la arena de una playa larga bordeada de palmeras',
        en: 'Footprints in the sand of a long palm-lined beach',
      },
    },
  },
  about: {
    title: { es: 'Una casa grande junto al agua', en: 'A big house by the water' },
    paragraphs: [
      {
        es: 'Casa Salobre es pequeña a propósito. Con quince habitaciones, en recepción saben tu nombre desde el primer día y siempre queda una hamaca libre.',
        en: 'Casa Salobre is small on purpose. With fifteen rooms, reception knows your name from day one and there is always a free hammock.',
      },
      {
        es: 'El desayuno se sirve hasta las once, la pesca llega por la mañana y la playa está a cuarenta pasos de la piscina.',
        en: 'Breakfast runs until eleven, the catch arrives in the morning and the beach is forty steps from the pool.',
      },
    ],
    image: {
      image: 'hammock-terrace',
      alt: {
        es: 'Hamaca blanca bajo un techo de palma, con la playa al fondo',
        en: 'White hammock under a palm roof, with the beach behind',
      },
    },
  },
  highlights: [
    {
      title: { es: 'Playa a cuarenta pasos', en: 'Beach forty steps away' },
      description: {
        es: 'Sillas, sombra y toallas sin costo para huéspedes.',
        en: 'Chairs, shade and towels at no cost for guests.',
      },
    },
    {
      title: { es: 'Desayuno incluido', en: 'Breakfast included' },
      description: {
        es: 'Frutas, arepas y café de la Sierra, de 7:00 a 11:00.',
        en: 'Fruit, arepas and Sierra coffee, from 7:00 to 11:00.',
      },
    },
    {
      title: { es: 'Solo quince habitaciones', en: 'Only fifteen rooms' },
      description: {
        es: 'Silencio por la noche y espacio en la piscina durante el día.',
        en: 'Quiet at night and room in the pool by day.',
      },
    },
  ],
  timeZone: 'America/Bogota',
  checkInTime: '15:00',
  checkOutTime: '12:00',
  contact: {
    phone: '+57 300 000 0000',
    email: 'hola@casasalobre.example',
    whatsappNumber: '+573000000000',
    whatsappMessage: {
      es: 'Hola, quiero información sobre Casa Salobre.',
      en: 'Hello, I would like information about Casa Salobre.',
    },
  },
  location: {
    street: 'Vía al mar, sector Playa Salobre',
    city: 'Palomino',
    region: 'La Guajira',
    country: 'Colombia',
    latitude: 11.2456,
    longitude: -73.5586,
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=11.2456%2C-73.5586',
  },
  landmarks: [
    {
      id: 'beach',
      name: { es: 'Playa Salobre', en: 'Playa Salobre beach' },
      distanceMeters: 40,
    },
    {
      id: 'town',
      name: { es: 'Centro de Palomino', en: 'Palomino town centre' },
      distanceMeters: 1200,
    },
    {
      id: 'river',
      name: { es: 'Desembocadura del río', en: 'River mouth' },
      distanceMeters: 1800,
    },
    {
      id: 'park',
      name: { es: 'Parque Tayrona', en: 'Tayrona National Park' },
      distanceMeters: 42000,
    },
  ],
  routes: [
    {
      id: 'plane',
      name: { es: 'Desde el aeropuerto', en: 'From the airport' },
      description: {
        es: 'El aeropuerto más cercano es el de Santa Marta. Podemos recogerte: el trayecto dura unas dos horas.',
        en: 'The nearest airport is Santa Marta. We can pick you up: the drive takes about two hours.',
      },
    },
    {
      id: 'car',
      name: { es: 'En carro', en: 'By car' },
      description: {
        es: 'Toma la Troncal del Caribe hacia Riohacha y gira al mar en la entrada de Palomino. Hay parqueadero propio.',
        en: 'Take the Troncal del Caribe towards Riohacha and turn to the sea at the Palomino entrance. Private parking available.',
      },
    },
    {
      id: 'bus',
      name: { es: 'En bus', en: 'By bus' },
      description: {
        es: 'Los buses entre Santa Marta y Riohacha paran en Palomino. Desde allí, diez minutos en mototaxi.',
        en: 'Buses between Santa Marta and Riohacha stop in Palomino. From there, ten minutes by mototaxi.',
      },
    },
  ],
  social: [
    { name: 'Instagram', url: 'https://example.com/instagram' },
    { name: 'Facebook', url: 'https://example.com/facebook' },
  ],
} satisfies DummyHotel as DummyHotel
