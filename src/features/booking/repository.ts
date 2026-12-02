import { createDemoBookingRepository } from '@/data/dummy/bookingRepository'
import { cookieReservationStore } from '@/data/dummy/cookieReservationStore'
import { hotel } from '@/data/dummy/hotel'
import { rooms } from '@/data/dummy/rooms'
import { todayIn } from '@/domain/stayDates'

import type { BookingRepository } from './port'

/**
 * Active implementation of the booking port. Phase 2 returns the database one
 * here, and nothing else in the app changes.
 */
export function getBookingRepository(): BookingRepository {
  return createDemoBookingRepository({
    rooms,
    today: todayIn(hotel.timeZone, new Date()),
    store: cookieReservationStore,
  })
}
