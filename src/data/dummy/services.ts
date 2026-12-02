import type { DummyService } from './types'

export const services: DummyService[] = [
  {
    id: 'restaurant',
    kind: 'service',
    name: { es: 'Restaurante La Red', en: 'La Red restaurant' },
    description: {
      es: 'Pescado y mariscos del día, con mesas junto a la piscina o bajo techo.',
      en: 'Fish and seafood of the day, with tables by the pool or indoors.',
    },
    schedule: { es: 'Todos los días, de 12:00 a 22:00', en: 'Every day, 12:00 to 22:00' },
    price: 'onSite',
    image: {
      image: 'restaurant',
      alt: { es: 'Mesa servida con copas de vino', en: 'Table set with wine glasses' },
    },
  },
  {
    id: 'pool',
    kind: 'service',
    name: { es: 'Piscina de patio', en: 'Courtyard pool' },
    description: {
      es: 'Un patio de muros viejos con sombra por la mañana y sol por la tarde.',
      en: 'An old-walled courtyard with morning shade and afternoon sun.',
    },
    schedule: { es: 'De 7:00 a 21:00', en: '7:00 to 21:00' },
    price: 'included',
    image: {
      image: 'pool-patio',
      alt: {
        es: 'Piscina alargada en un patio de muros antiguos',
        en: 'Long pool in a courtyard with old walls',
      },
    },
  },
  {
    id: 'bar',
    kind: 'service',
    name: { es: 'Bar del muelle', en: 'Pier bar' },
    description: {
      es: 'Jugos por la mañana y cocteles con frutas del Caribe al atardecer.',
      en: 'Juices in the morning and Caribbean fruit cocktails at sunset.',
    },
    schedule: { es: 'De 10:00 a 23:00', en: '10:00 to 23:00' },
    price: 'onSite',
    image: {
      image: 'cocktails',
      alt: { es: 'Cocteles de frutas sobre la barra', en: 'Fruit cocktails on the bar' },
    },
  },
  {
    id: 'spa',
    kind: 'service',
    name: { es: 'Masajes', en: 'Massages' },
    description: {
      es: 'Sesiones de una hora con aceites de coco y cacao, en una cabaña del jardín.',
      en: 'One-hour sessions with coconut and cocoa oils, in a garden cabin.',
    },
    schedule: { es: 'Con cita, de 9:00 a 18:00', en: 'By appointment, 9:00 to 18:00' },
    price: 180_000,
    image: {
      image: 'spa',
      alt: { es: 'Aceites y sales de baño con flores', en: 'Oils and bath salts with flowers' },
    },
  },
  {
    id: 'snorkel',
    kind: 'experience',
    name: { es: 'Careteo en el arrecife', en: 'Reef snorkelling' },
    description: {
      es: 'Dos horas con guía en aguas de poca profundidad. Incluye equipo y transporte en lancha.',
      en: 'Two guided hours in shallow water. Gear and boat transfer included.',
    },
    schedule: { es: 'Salida a las 9:00', en: 'Departs at 9:00' },
    price: 150_000,
    image: {
      image: 'snorkel',
      alt: {
        es: 'Persona con aletas buceando sobre el arrecife',
        en: 'Person with fins diving over the reef',
      },
    },
  },
  {
    id: 'sailing',
    kind: 'experience',
    name: { es: 'Velero al atardecer', en: 'Sunset sailing' },
    description: {
      es: 'Tres horas de navegación con bebida y pasabocas. Máximo ocho personas.',
      en: 'Three hours on the water with a drink and snacks. Eight people at most.',
    },
    schedule: { es: 'Salida a las 15:30', en: 'Departs at 15:30' },
    price: 260_000,
    image: {
      image: 'sailing',
      alt: { es: 'Velero navegando en mar abierto', en: 'Sailing boat on the open sea' },
    },
  },
  {
    id: 'yoga',
    kind: 'experience',
    name: { es: 'Yoga frente al mar', en: 'Yoga by the sea' },
    description: {
      es: 'Una hora para todos los niveles, antes de que caliente el sol.',
      en: 'One hour for every level, before the sun warms up.',
    },
    schedule: { es: 'Martes, jueves y sábado, 6:30', en: 'Tuesday, Thursday and Saturday, 6:30' },
    price: 'included',
    image: {
      image: 'yoga',
      alt: {
        es: 'Persona de espaldas meditando frente a las olas',
        en: 'Person seen from behind meditating by the waves',
      },
    },
  },
  {
    id: 'cooking',
    kind: 'experience',
    name: { es: 'Cocina de mar', en: 'Seafood cooking' },
    description: {
      es: 'Compra en el muelle y cocina con el chef. Termina en la mesa, con lo que prepares.',
      en: 'Buy at the pier and cook with the chef. It ends at the table, with what you made.',
    },
    schedule: { es: 'Miércoles y viernes, 10:00', en: 'Wednesday and Friday, 10:00' },
    price: 190_000,
    image: {
      image: 'seafood',
      alt: { es: 'Plato de langosta y camarones', en: 'Plate of lobster and prawns' },
    },
  },
]
