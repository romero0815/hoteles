import type { NightPrice } from './pricing'
import type { StayRange } from './stayDates'

export type Occupants = { adults: number; children: number }
export type Stay = StayRange & Occupants

/** Units of a room type taken during a range, by a reservation or a block. */
export type OccupancyEntry = StayRange & { roomTypeId: string; units: number }

export type NewReservation = Stay & {
  /** Identifies one submission: repeating it must not create a second reservation. */
  requestId: string
  roomTypeId: string
  nights: NightPrice[]
  total: number
}

/** `pending` will arrive with payments (phase 3). */
export type Reservation = NewReservation & { code: string; status: 'confirmed' | 'cancelled' }

export type GuestDetails = { fullName: string; email: string; phone: string }

export type CreateResult =
  { ok: true; reservation: Reservation } | { ok: false; reason: 'sold_out' }
