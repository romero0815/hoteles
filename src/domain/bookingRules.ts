import type { GuestDetails, Occupants, Stay } from './booking'
import type { RoomCapacity } from './content'
import { addDays, countNights, isStayDate, type StayDate } from './stayDates'

export const MAX_NIGHTS = 30
export const MAX_ADVANCE_DAYS = 365
/** Limits of the search form; each room type has its own, stricter or equal. */
export const MAX_ADULTS = 4
export const MAX_CHILDREN = 3

export type StayError =
  | 'invalidDates'
  | 'checkInPast'
  | 'checkOutBeforeCheckIn'
  | 'tooManyNights'
  | 'tooFarAhead'
  | 'invalidGuests'

const isCount = (value: number, min: number, max: number) =>
  Number.isInteger(value) && value >= min && value <= max

/** First problem of a stay, or `null` when it can be searched. */
export function validateStay(stay: Stay, today: StayDate): StayError | null {
  if (!isStayDate(stay.checkIn) || !isStayDate(stay.checkOut)) return 'invalidDates'
  if (stay.checkIn < today) return 'checkInPast'
  if (stay.checkOut <= stay.checkIn) return 'checkOutBeforeCheckIn'
  if (countNights(stay) > MAX_NIGHTS) return 'tooManyNights'
  if (stay.checkIn > addDays(today, MAX_ADVANCE_DAYS)) return 'tooFarAhead'
  if (!isCount(stay.adults, 1, MAX_ADULTS) || !isCount(stay.children, 0, MAX_CHILDREN)) {
    return 'invalidGuests'
  }
  return null
}

/** Children count towards the capacity of the room. */
export function fitsRoom(room: RoomCapacity, { adults, children }: Occupants): boolean {
  return (
    adults <= room.maxAdults && children <= room.maxChildren && adults + children <= room.maxGuests
  )
}

export type GuestErrors = Partial<Record<keyof GuestDetails, 'required' | 'invalid'>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^[\d\s+\-()]{6,30}$/
const MIN_PHONE_DIGITS = 6

export function validateGuest({ fullName, email, phone }: GuestDetails): GuestErrors {
  const errors: GuestErrors = {}
  if (!fullName) errors.fullName = 'required'
  else if (fullName.length < 3 || fullName.length > 120) errors.fullName = 'invalid'
  if (!email) errors.email = 'required'
  else if (email.length > 254 || !EMAIL.test(email)) errors.email = 'invalid'
  if (!phone) errors.phone = 'required'
  else if (!PHONE.test(phone) || phone.replace(/\D/g, '').length < MIN_PHONE_DIGITS) {
    errors.phone = 'invalid'
  }
  return errors
}
