import { describe, expect, it } from 'vitest'

import type { NewReservation } from '@/domain/booking'
import type { BookingRepository } from '@/features/booking/port'

/** Room `double` has 2 units and `single` has 1; nothing is occupied at the start. */
export function bookingRepositoryContract(
  name: string,
  createRepository: () => Promise<BookingRepository>,
) {
  const input = (change: Partial<NewReservation> = {}): NewReservation => ({
    requestId: crypto.randomUUID(),
    roomTypeId: 'single',
    checkIn: '2027-03-10',
    checkOut: '2027-03-12',
    adults: 2,
    children: 0,
    nights: [
      { night: '2027-03-10', price: 100 },
      { night: '2027-03-11', price: 100 },
    ],
    total: 200,
    ...change,
  })

  describe(`BookingRepository: ${name}`, () => {
    it('creates a reservation and finds it by code', async () => {
      const repository = await createRepository()
      const result = await repository.create(input())
      if (!result.ok) throw new Error('expected a reservation')
      expect(result.reservation).toMatchObject({ status: 'confirmed', total: 200 })
      expect(await repository.findByCode(result.reservation.code)).toEqual(result.reservation)
      expect(await repository.findByCode('UNKNOWN2')).toBeNull()
    })

    it('rejects the last unit the second time', async () => {
      const repository = await createRepository()
      expect((await repository.create(input())).ok).toBe(true)
      expect(await repository.create(input())).toEqual({ ok: false, reason: 'sold_out' })
      expect((await repository.create(input({ roomTypeId: 'double' }))).ok).toBe(true)
    })

    it('rejects a range that only shares one night', async () => {
      const repository = await createRepository()
      await repository.create(input())
      const result = await repository.create(
        input({ checkIn: '2027-03-11', checkOut: '2027-03-14' }),
      )
      expect(result.ok).toBe(false)
    })

    it('accepts an arrival on the departure day', async () => {
      const repository = await createRepository()
      await repository.create(input())
      const result = await repository.create(
        input({ checkIn: '2027-03-12', checkOut: '2027-03-13' }),
      )
      expect(result.ok).toBe(true)
    })

    it('returns the same reservation when a request is repeated, even if sold out', async () => {
      const repository = await createRepository()
      const request = input()
      const firstTime = await repository.create(request)
      expect(await repository.create(request)).toEqual(firstTime)
    })

    it('rejects an unknown room type', async () => {
      const repository = await createRepository()
      expect((await repository.create(input({ roomTypeId: 'nope' }))).ok).toBe(false)
    })

    it('reports the occupancy that overlaps the range only', async () => {
      const repository = await createRepository()
      await repository.create(input())
      expect(
        await repository.findOccupancy({ checkIn: '2027-03-11', checkOut: '2027-03-12' }),
      ).toEqual([{ roomTypeId: 'single', checkIn: '2027-03-10', checkOut: '2027-03-12', units: 1 }])
      expect(
        await repository.findOccupancy({ checkIn: '2027-03-12', checkOut: '2027-03-15' }),
      ).toEqual([])
    })
  })
}
