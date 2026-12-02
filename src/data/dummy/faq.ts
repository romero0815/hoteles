import type { LocalizedText } from './types'

export const faq: { id: string; question: LocalizedText; answer: LocalizedText }[] = [
  {
    id: 'breakfast',
    question: { es: '¿El desayuno está incluido?', en: 'Is breakfast included?' },
    answer: {
      es: 'Sí, en todas las habitaciones. Se sirve de 7:00 a 11:00 junto a la piscina.',
      en: 'Yes, in every room. It is served from 7:00 to 11:00 by the pool.',
    },
  },
  {
    id: 'children',
    question: { es: '¿Puedo ir con niños?', en: 'Can I bring children?' },
    answer: {
      es: 'Sí. Los niños cuentan para la capacidad de la habitación y no pagan aparte. La Suite Manglar es la más cómoda para familias.',
      en: 'Yes. Children count towards the room capacity and do not pay extra. The Manglar Suite is the most comfortable for families.',
    },
  },
  {
    id: 'schedule',
    question: {
      es: '¿A qué hora puedo entrar y salir?',
      en: 'What are check-in and check-out times?',
    },
    answer: {
      es: 'La entrada es desde las 15:00 y la salida hasta las 12:00. Si llegas antes, guardamos tu equipaje y puedes usar la piscina.',
      en: 'Check-in is from 15:00 and check-out until 12:00. If you arrive early, we keep your luggage and you can use the pool.',
    },
  },
  {
    id: 'transfer',
    question: { es: '¿Me recogen en el aeropuerto?', en: 'Do you pick me up at the airport?' },
    answer: {
      es: 'Sí, desde el aeropuerto de Santa Marta. Pídelo al reservar o escríbenos por WhatsApp; el trayecto dura unas dos horas.',
      en: 'Yes, from Santa Marta airport. Ask when you book or message us on WhatsApp; the drive takes about two hours.',
    },
  },
  {
    id: 'payment',
    question: { es: '¿Cuándo pago la reserva?', en: 'When do I pay for the booking?' },
    answer: {
      es: 'En esta demostración no se paga nada: la reserva es simulada.',
      en: 'In this demonstration nothing is paid: the booking is simulated.',
    },
  },
]
