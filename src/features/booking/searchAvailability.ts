import { availableUnits } from '@/domain/availability'
import type { Stay } from '@/domain/booking'
import { fitsRoom, MAX_ADVANCE_DAYS, type StayError, validateStay } from '@/domain/bookingRules'
import type { RoomType } from '@/domain/content'
import { priceStay, type StayPrice } from '@/domain/pricing'
import { addDays, countNights, type StayDate, type StayRange } from '@/domain/stayDates'

import type { BookingRepository } from './port'

export type RoomOffer = { room: RoomType; unitsLeft: number; price: StayPrice }

export type SearchResult =
  | { ok: false; error: StayError }
  | {
      ok: true
      available: RoomOffer[]
      soldOut: RoomType[]
      /** Nearby ranges of the same length, only when nothing is available. */
      alternatives: StayRange[]
    }

const ALTERNATIVE_WINDOW_DAYS = 14
const MAX_ALTERNATIVES = 3

type Deps = { repository: BookingRepository; rooms: readonly RoomType[]; today: StayDate }

export async function searchAvailability(
  stay: Stay,
  { repository, rooms, today }: Deps,
): Promise<SearchResult> {
  const error = validateStay(stay, today)
  if (error) return { ok: false, error }

  const fitting = rooms.filter((room) => fitsRoom(room, stay))
  const occupancy = await repository.findOccupancy(stay)
  const offers = fitting.map((room) => ({
    room,
    unitsLeft: availableUnits(room.id, room.totalUnits, occupancy, stay),
    price: priceStay(room.rates, stay),
  }))
  const available = offers.filter(({ unitsLeft }) => unitsLeft > 0)

  return {
    ok: true,
    available,
    soldOut: offers.filter(({ unitsLeft }) => unitsLeft === 0).map(({ room }) => room),
    alternatives:
      fitting.length && !available.length
        ? await findAlternatives(stay, fitting, repository, today)
        : [],
  }
}

async function findAlternatives(
  stay: Stay,
  rooms: readonly RoomType[],
  repository: BookingRepository,
  today: StayDate,
): Promise<StayRange[]> {
  const nights = countNights(stay)
  const occupancy = await repository.findOccupancy({
    checkIn: addDays(stay.checkIn, -ALTERNATIVE_WINDOW_DAYS),
    checkOut: addDays(stay.checkOut, ALTERNATIVE_WINDOW_DAYS),
  })
  const latest = addDays(today, MAX_ADVANCE_DAYS)
  const ranges: StayRange[] = []
  // Closest first: one day later, one day earlier, two days later…
  for (let distance = 1; distance <= ALTERNATIVE_WINDOW_DAYS; distance++) {
    for (const offset of [distance, -distance]) {
      const checkIn = addDays(stay.checkIn, offset)
      const range = { checkIn, checkOut: addDays(checkIn, nights) }
      if (checkIn < today || checkIn > latest) continue
      if (rooms.some((room) => availableUnits(room.id, room.totalUnits, occupancy, range) > 0)) {
        ranges.push(range)
      }
    }
    if (ranges.length >= MAX_ALTERNATIVES) break
  }
  return ranges.slice(0, MAX_ALTERNATIVES).sort((a, b) => a.checkIn.localeCompare(b.checkIn))
}
