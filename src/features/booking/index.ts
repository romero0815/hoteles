import type { Reservation, Stay } from '@/domain/booking'
import { todayIn } from '@/domain/stayDates'
import type { Locale } from '@/i18n/config'
import { getHotel, getRooms } from '@/lib/content'

import { createReservation, type ReservationOutcome } from './createReservation'
import { getBookingRepository } from './repository'
import { searchAvailability, type SearchResult } from './searchAvailability'

/** Entry points of the booking flow with their real dependencies. */

async function hotelToday(locale: Locale) {
  return todayIn((await getHotel(locale)).timeZone, new Date())
}

export async function search(stay: Stay, locale: Locale): Promise<SearchResult> {
  const [rooms, today] = await Promise.all([getRooms(locale), hotelToday(locale)])
  return searchAvailability(stay, { repository: getBookingRepository(), rooms, today })
}

export async function reserve(
  request: Omit<Parameters<typeof createReservation>[0], 'room'> & { roomSlug: string },
  locale: Locale,
): Promise<ReservationOutcome> {
  const [rooms, today] = await Promise.all([getRooms(locale), hotelToday(locale)])
  const room = rooms.find(({ slug }) => slug === request.roomSlug) ?? null
  return createReservation({ ...request, room }, { repository: getBookingRepository(), today })
}

export async function findReservation(code: string): Promise<Reservation | null> {
  return getBookingRepository().findByCode(code)
}
