import type { OccupancyEntry } from './booking'
import { eachNight, type StayRange } from './stayDates'

/**
 * Units free for the whole range: the total minus the busiest night. Stays that
 * do not share a night never add up, and a check-out frees that same night.
 */
export function availableUnits(
  roomTypeId: string,
  totalUnits: number,
  occupancy: readonly OccupancyEntry[],
  range: StayRange,
): number {
  const entries = occupancy.filter((entry) => entry.roomTypeId === roomTypeId)
  const busiest = eachNight(range).reduce((max, night) => {
    const taken = entries
      .filter((entry) => entry.checkIn <= night && night < entry.checkOut)
      .reduce((sum, entry) => sum + entry.units, 0)
    return Math.max(max, taken)
  }, 0)
  return Math.max(0, totalUnits - busiest)
}

export function overlaps(a: StayRange, b: StayRange): boolean {
  return a.checkIn < b.checkOut && b.checkIn < a.checkOut
}
