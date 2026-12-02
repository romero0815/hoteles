import type { CreateResult, NewReservation, OccupancyEntry, Reservation } from '@/domain/booking'
import type { StayRange } from '@/domain/stayDates'

/** Every implementation must pass `tests/contract/bookingRepository.ts`. */
export interface BookingRepository {
  /** Reservations and blocks that share at least one night with the range. */
  findOccupancy(range: StayRange): Promise<OccupancyEntry[]>
  /**
   * Checks and saves as a single operation. Repeating a `requestId` returns the
   * reservation it created the first time.
   */
  create(input: NewReservation): Promise<CreateResult>
  findByCode(code: string): Promise<Reservation | null>
}
