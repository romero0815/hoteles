import { describe, expect, it } from 'vitest'

import { createDemoBookingRepository } from '@/data/dummy/bookingRepository'
import { decodeReservations, encodeReservations } from '@/data/dummy/reservationCookie'
import type { Reservation } from '@/domain/booking'
import { eachNight } from '@/domain/stayDates'
import { createReservation } from '@/features/booking/createReservation'
import { searchAvailability } from '@/features/booking/searchAvailability'
import { parseStay, stayQuery } from '@/features/booking/stayParams'
import { getRooms } from '@/lib/content'

const today = '2027-03-01' // Monday, low season
const rooms = await getRooms('es')

function setup() {
  let saved: Reservation[] = []
  return createDemoBookingRepository({
    rooms,
    today,
    store: {
      read: async () => saved,
      write: async (reservations) => {
        saved = reservations
      },
    },
  })
}

const stay = { checkIn: '2027-03-02', checkOut: '2027-03-04', adults: 2, children: 0 }
const guest = { fullName: 'Ana Ruiz', email: 'ana@example.com', phone: '+57 300 1234567' }

describe('searchAvailability', () => {
  const search = (change = {}) =>
    searchAvailability({ ...stay, ...change }, { repository: setup(), rooms, today })

  it('returns offers with their total', async () => {
    const result = await search()
    if (!result.ok) throw new Error(result.error)
    expect(result.available.map(({ room }) => room.id)).toEqual([
      'brisa',
      'ceiba',
      'horizonte',
      'manglar',
    ])
    expect(result.available[0]?.price.total).toBe(760_000)
  })

  it('leaves out rooms that do not fit the group', async () => {
    const result = await search({ adults: 4, children: 1 })
    if (!result.ok) throw new Error(result.error)
    expect(result.available.map(({ room }) => room.id)).toEqual(['manglar'])
  })

  it('separates sold-out rooms', async () => {
    const result = await search({ checkIn: '2027-03-10', checkOut: '2027-03-12' })
    if (!result.ok) throw new Error(result.error)
    expect(result.soldOut.map(({ id }) => id)).toEqual(['horizonte'])
    expect(result.available.find(({ room }) => room.id === 'ceiba')?.unitsLeft).toBe(1)
  })

  it('offers nearby dates of the same length when everything is full', async () => {
    // Full from day 40 (10 April) to day 44.
    const result = await search({ checkIn: '2027-04-11', checkOut: '2027-04-13' })
    if (!result.ok) throw new Error(result.error)
    expect(result.available).toEqual([])
    expect(result.alternatives).toEqual([
      { checkIn: '2027-04-08', checkOut: '2027-04-10' },
      { checkIn: '2027-04-14', checkOut: '2027-04-16' },
      { checkIn: '2027-04-15', checkOut: '2027-04-17' },
    ])
  })

  it('reports invalid stays', async () => {
    expect(await search({ checkIn: '2027-02-01' })).toEqual({ ok: false, error: 'checkInPast' })
  })
})

describe('createReservation', () => {
  const room = rooms.find(({ id }) => id === 'brisa') ?? null
  const request = { requestId: crypto.randomUUID(), stay, room, guest, shownTotal: 760_000 }

  it('confirms with the server price and stores no guest data', async () => {
    const outcome = await createReservation(request, { repository: setup(), today })
    if (outcome.status !== 'confirmed') throw new Error(outcome.status)
    expect(outcome.reservation.total).toBe(760_000)
    expect(JSON.stringify(outcome.reservation)).not.toContain('Ana')
  })

  it.each([
    [{ shownTotal: 1 }, { status: 'price_changed', total: 760_000 }],
    [{ shownTotal: NaN }, { status: 'price_changed', total: 760_000 }],
    [{ room: null }, { status: 'invalid_stay' }],
    [{ requestId: 'x' }, { status: 'invalid_stay' }],
    [{ stay: { ...stay, adults: 3 } }, { status: 'invalid_stay' }],
    [
      { guest: { ...guest, email: '' } },
      { status: 'invalid_guest', errors: { email: 'required' } },
    ],
  ])('rejects %j', async (change, expected) => {
    const outcome = await createReservation(
      { ...request, ...change },
      { repository: setup(), today },
    )
    expect(outcome).toEqual(expected)
  })

  it('reports a room sold out in between', async () => {
    const horizonte = rooms.find(({ id }) => id === 'horizonte') ?? null
    const outcome = await createReservation(
      {
        ...request,
        room: horizonte,
        stay: { ...stay, checkIn: '2027-03-09', checkOut: '2027-03-10' },
        shownTotal: 690_000,
      },
      { repository: setup(), today },
    )
    expect(outcome).toEqual({ status: 'sold_out' })
  })
})

describe('reservation cookie', () => {
  const range = { checkIn: '2027-03-02', checkOut: '2027-04-01' }
  const nights = eachNight(range).map((night) => ({ night, price: 1_180_000 }))
  const reservation = (): Reservation => ({
    ...range,
    code: 'ABCD2345',
    requestId: crypto.randomUUID(),
    roomTypeId: 'horizonte',
    adults: 2,
    children: 1,
    nights,
    total: nights.length * 1_180_000,
    status: 'confirmed',
  })

  it('round-trips and keeps only the last five, below 4 KB', () => {
    const all = Array.from({ length: 7 }, reservation)
    const encoded = encodeReservations(all)
    expect(decodeReservations(encoded)).toEqual(all.slice(-5))
    expect(encoded.length).toBeLessThan(3900)
  })

  it('drops anything malformed', () => {
    const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')
    const ok = ['ABCD2345', 'id', 'brisa', '2027-03-02', '2027-03-03', 2, 0, [100]]
    expect(decodeReservations(encode([ok]))).toHaveLength(1)
    for (const bad of [
      undefined,
      'not base64 json',
      encode({}),
      encode([null]),
      encode([[...ok.slice(0, 7), [-1]]]),
      encode([[...ok.slice(0, 7), [1, 2]]]),
      encode([['<script>', ...ok.slice(1)]]),
      encode([[...ok.slice(0, 4), '9999-01-01', 2, 0, [100]]]),
    ]) {
      expect(decodeReservations(bad)).toEqual([])
    }
  })
})

describe('stay params', () => {
  it('round-trips through the URL', () => {
    const query = Object.fromEntries(new URLSearchParams(stayQuery(stay, 'brisa')))
    expect(parseStay(query)).toEqual(stay)
  })

  it('handles missing, repeated and malformed values', () => {
    expect(parseStay({})).toBeNull()
    expect(parseStay({ checkIn: ['2027-03-02', 'x'], checkOut: '2027-03-04' })).toEqual(stay)
    expect(parseStay({ checkIn: 'a', adults: '1e3' })?.adults).toBeNaN()
  })
})
