import type { LocalizedText } from './types'

/** Example comments for the demo. They are labelled as examples on the page. */
export const reviews: {
  id: string
  author: string
  origin: LocalizedText
  rating: 4 | 5
  text: LocalizedText
}[] = [
  {
    id: 'r1',
    author: 'Valentina R.',
    origin: { es: 'Medellín, Colombia', en: 'Medellín, Colombia' },
    rating: 5,
    text: {
      es: 'Despertar con el mar enfrente y desayunar junto a la piscina. Volvería mañana mismo.',
      en: 'Waking up facing the sea and having breakfast by the pool. I would go back tomorrow.',
    },
  },
  {
    id: 'r2',
    author: 'Tom H.',
    origin: { es: 'Londres, Reino Unido', en: 'London, United Kingdom' },
    rating: 5,
    text: {
      es: 'Pequeño y tranquilo, justo lo que buscábamos. El velero al atardecer fue lo mejor del viaje.',
      en: 'Small and quiet, exactly what we wanted. The sunset sail was the best part of the trip.',
    },
  },
  {
    id: 'r3',
    author: 'Camila y Andrés',
    origin: { es: 'Bogotá, Colombia', en: 'Bogotá, Colombia' },
    rating: 5,
    text: {
      es: 'La Suite Manglar es perfecta para ir con niños: dos ambientes y la playa a un paso.',
      en: 'The Manglar Suite is perfect with kids: two rooms and the beach a step away.',
    },
  },
  {
    id: 'r4',
    author: 'Lucía M.',
    origin: { es: 'Madrid, España', en: 'Madrid, Spain' },
    rating: 4,
    text: {
      es: 'El careteo en el arrecife, increíble. Lleva repelente para la tarde y todo perfecto.',
      en: 'The reef snorkelling was amazing. Bring repellent for the evening and it is perfect.',
    },
  },
  {
    id: 'r5',
    author: 'Daniel P.',
    origin: { es: 'Ciudad de México, México', en: 'Mexico City, Mexico' },
    rating: 5,
    text: {
      es: 'En recepción sabían nuestro nombre desde el primer día. Se nota que son pocas habitaciones.',
      en: 'Reception knew our names from day one. You can tell there are only a few rooms.',
    },
  },
  {
    id: 'r6',
    author: 'Sofía L.',
    origin: { es: 'Cali, Colombia', en: 'Cali, Colombia' },
    rating: 5,
    text: {
      es: 'La cocina de mar con el chef fue la experiencia más bonita. Comimos lo que preparamos.',
      en: 'Cooking seafood with the chef was the loveliest experience. We ate what we made.',
    },
  },
  {
    id: 'r7',
    author: 'Martin K.',
    origin: { es: 'Berlín, Alemania', en: 'Berlin, Germany' },
    rating: 4,
    text: {
      es: 'Muy buena relación calidad-precio. La recogida en el aeropuerto nos ahorró mucho estrés.',
      en: 'Great value for money. The airport pick-up saved us a lot of stress.',
    },
  },
  {
    id: 'r8',
    author: 'Isabel G.',
    origin: { es: 'Barranquilla, Colombia', en: 'Barranquilla, Colombia' },
    rating: 5,
    text: {
      es: 'Yoga frente al mar a las seis y media y hamaca toda la tarde. Así se descansa.',
      en: 'Yoga by the sea at half past six and a hammock all afternoon. That is how you rest.',
    },
  },
  {
    id: 'r9',
    author: 'Emma W.',
    origin: { es: 'Toronto, Canadá', en: 'Toronto, Canada' },
    rating: 5,
    text: {
      es: 'La Suite Horizonte vale cada peso. El balcón al amanecer es otra cosa.',
      en: 'The Horizonte Suite is worth every peso. The balcony at sunrise is something else.',
    },
  },
  {
    id: 'r10',
    author: 'Julián T.',
    origin: { es: 'Buenos Aires, Argentina', en: 'Buenos Aires, Argentina' },
    rating: 5,
    text: {
      es: 'Silencio por la noche y la piscina casi para nosotros. Exactamente lo que prometen.',
      en: 'Quiet at night and the pool almost to ourselves. Exactly what they promise.',
    },
  },
]
