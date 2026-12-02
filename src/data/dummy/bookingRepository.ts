import { randomInt } from 'node:crypto'

import { availableUnits, overlaps } from '@/domain/availability'
import type { OccupancyEntry, Reservation } from '@/domain/booking'
import type { RoomType } from '@/domain/content'
import type { StayDate } from '@/domain/stayDates'
import type { BookingRepository } from '@/features/booking/port'

import { simulatedOccupancy } from './occupancy'

export type ReservationStore = {
  read(): Promise<Reservation[]>
  write(reservations: Reservation[]): Promise<void>
}

type Deps = {
  rooms: readonly Pick<RoomType, 'id' | 'totalUnits'>[]
  today: StayDate
  store: ReservationStore
  occupancy?: OccupancyEntry[]
}

/** Without characters that look alike (0/O, 1/I/L). */
const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const CODE_LENGTH = 8

const newCode = () =>
  Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('')

/**
 * Simulated bookings (H-05): fixed occupancy relative to today plus the
 * visitor's own reservations. There is no concurrency between visitors, so
 * check-then-save is enough here; the database implementation needs a lock.
 */
export function createDemoBookingRepository({
  rooms,
  today,
  store,
  occupancy = simulatedOccupancy(today),
}: Deps): BookingRepository {
  const allOccupancy = (reservations: Reservation[]): OccupancyEntry[] => [
    ...occupancy,
    ...reservations
      .filter(({ status }) => status === 'confirmed')
      .map(({ roomTypeId, checkIn, checkOut }) => ({ roomTypeId, checkIn, checkOut, units: 1 })),
  ]

  return {
    async findOccupancy(range) {
      return allOccupancy(await store.read()).filter((entry) => overlaps(entry, range))
    },

    async create(input) {
      const reservations = await store.read()
      const repeated = reservations.find(({ requestId }) => requestId === input.requestId)
      if (repeated) return { ok: true, reservation: repeated }

      const room = rooms.find(({ id }) => id === input.roomTypeId)
      const free = room
        ? availableUnits(room.id, room.totalUnits, allOccupancy(reservations), input)
        : 0
      if (free < 1) return { ok: false, reason: 'sold_out' }

      const reservation: Reservation = { ...input, code: newCode(), status: 'confirmed' }
      await store.write([...reservations, reservation])
      return { ok: true, reservation }
    },

    async findByCode(code) {
      return (await store.read()).find((reservation) => reservation.code === code) ?? null
    },
  }
}
