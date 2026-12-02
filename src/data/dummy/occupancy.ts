import type { OccupancyEntry } from '@/domain/booking'
import { addDays, type StayDate } from '@/domain/stayDates'

/** `startsIn` counts days from today, so the demo always shows every case. */
type RelativeOccupancy = { roomTypeId: string; startsIn: number; nights: number; units: number }

const entries: RelativeOccupancy[] = [
  { roomTypeId: 'brisa', startsIn: 0, nights: 3, units: 2 },
  { roomTypeId: 'brisa', startsIn: 12, nights: 5, units: 4 },
  // Last unit of Ceiba.
  { roomTypeId: 'ceiba', startsIn: 5, nights: 10, units: 3 },
  // Horizonte sold out.
  { roomTypeId: 'horizonte', startsIn: 8, nights: 6, units: 3 },
  { roomTypeId: 'horizonte', startsIn: 20, nights: 4, units: 1 },
  { roomTypeId: 'manglar', startsIn: 3, nights: 4, units: 1 },
  // Whole hotel full for 4 nights (40 days from today).
  { roomTypeId: 'brisa', startsIn: 40, nights: 4, units: 6 },
  { roomTypeId: 'ceiba', startsIn: 40, nights: 4, units: 4 },
  { roomTypeId: 'horizonte', startsIn: 40, nights: 4, units: 3 },
  { roomTypeId: 'manglar', startsIn: 40, nights: 4, units: 2 },
]

export function simulatedOccupancy(today: StayDate): OccupancyEntry[] {
  return entries.map(({ roomTypeId, startsIn, nights, units }) => ({
    roomTypeId,
    units,
    checkIn: addDays(today, startsIn),
    checkOut: addDays(today, startsIn + nights),
  }))
}
