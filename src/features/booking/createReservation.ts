import type { GuestDetails, Reservation, Stay } from '@/domain/booking'
import { fitsRoom, type GuestErrors, validateGuest, validateStay } from '@/domain/bookingRules'
import type { RoomType } from '@/domain/content'
import { priceStay } from '@/domain/pricing'
import type { StayDate } from '@/domain/stayDates'

import type { BookingRepository } from './port'

export type ReservationRequest = {
  requestId: string
  stay: Stay
  room: RoomType | null
  guest: GuestDetails
  /** Total the visitor saw. The server price wins. */
  shownTotal: number
}

export type ReservationOutcome =
  | { status: 'confirmed'; reservation: Reservation }
  | { status: 'invalid_guest'; errors: GuestErrors }
  | { status: 'price_changed'; total: number }
  | { status: 'invalid_stay' }
  | { status: 'sold_out' }

const REQUEST_ID = /^[\da-f-]{36}$/

/** Price and availability are checked again here: nothing from the browser is trusted. */
export async function createReservation(
  { requestId, stay, room, guest, shownTotal }: ReservationRequest,
  { repository, today }: { repository: BookingRepository; today: StayDate },
): Promise<ReservationOutcome> {
  if (!room || !REQUEST_ID.test(requestId) || validateStay(stay, today) || !fitsRoom(room, stay)) {
    return { status: 'invalid_stay' }
  }
  const errors = validateGuest(guest)
  if (Object.keys(errors).length) return { status: 'invalid_guest', errors }

  const { nights, total } = priceStay(room.rates, stay)
  if (total !== shownTotal) return { status: 'price_changed', total }

  // In this demo the guest's details end here: they are never stored.
  const result = await repository.create({ ...stay, requestId, roomTypeId: room.id, nights, total })
  return result.ok
    ? { status: 'confirmed', reservation: result.reservation }
    : { status: 'sold_out' }
}
