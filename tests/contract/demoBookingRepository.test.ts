import { createDemoBookingRepository } from '@/data/dummy/bookingRepository'
import type { Reservation } from '@/domain/booking'

import { bookingRepositoryContract } from './bookingRepository'

bookingRepositoryContract('demo', async () => {
  let saved: Reservation[] = []
  return createDemoBookingRepository({
    rooms: [
      { id: 'single', totalUnits: 1 },
      { id: 'double', totalUnits: 2 },
    ],
    today: '2027-03-01',
    occupancy: [],
    store: {
      read: async () => saved,
      write: async (reservations) => {
        saved = reservations
      },
    },
  })
})
