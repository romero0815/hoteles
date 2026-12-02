import { describe, expect, it } from 'vitest'

import { availableUnits } from '@/domain/availability'
import { fitsRoom, validateGuest, validateStay } from '@/domain/bookingRules'
import { lowestPrice, nightPrice, priceStay } from '@/domain/pricing'
import { addDays, countNights, eachNight, isStayDate, todayIn } from '@/domain/stayDates'

describe('stay dates', () => {
  it('accepts only real calendar dates', () => {
    expect(isStayDate('2028-02-29')).toBe(true)
    for (const bad of ['2027-02-29', '2026-13-01', '2026-1-1', '', 'abc', '2026-02-30T00:00']) {
      expect(isStayDate(bad)).toBe(false)
    }
  })

  it('counts nights across months, years and leap days', () => {
    expect(countNights({ checkIn: '2026-12-30', checkOut: '2027-01-02' })).toBe(3)
    expect(countNights({ checkIn: '2028-02-28', checkOut: '2028-03-01' })).toBe(2)
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(eachNight({ checkIn: '2026-06-01', checkOut: '2026-06-03' })).toEqual([
      '2026-06-01',
      '2026-06-02',
    ])
  })

  it('uses the hotel time zone for today', () => {
    expect(todayIn('America/Bogota', new Date('2026-12-01T03:00:00Z'))).toBe('2026-11-30')
    expect(todayIn('America/Bogota', new Date('2026-12-01T05:00:00Z'))).toBe('2026-12-01')
  })
})

describe('availability', () => {
  const entry = (checkIn: string, checkOut: string, units = 1, roomTypeId = 'a') => ({
    roomTypeId,
    checkIn,
    checkOut,
    units,
  })
  const range = { checkIn: '2026-06-10', checkOut: '2026-06-14' }

  it('subtracts the busiest night, not every overlapping stay', () => {
    const occupancy = [entry('2026-06-10', '2026-06-12'), entry('2026-06-12', '2026-06-14')]
    expect(availableUnits('a', 2, occupancy, range)).toBe(1)
  })

  it('lets a guest arrive the day another one leaves, and vice versa', () => {
    const occupancy = [entry('2026-06-01', '2026-06-10'), entry('2026-06-14', '2026-06-20')]
    expect(availableUnits('a', 1, occupancy, range)).toBe(1)
  })

  it('ignores other room types and never goes below zero', () => {
    expect(availableUnits('a', 1, [entry('2026-06-11', '2026-06-12', 5, 'b')], range)).toBe(1)
    expect(availableUnits('a', 1, [entry('2026-06-11', '2026-06-12', 5)], range)).toBe(0)
  })
})

describe('pricing', () => {
  const rates = {
    base: 100,
    weekend: 150,
    seasons: [{ from: '12-15', to: '01-15', price: 300 }],
  }

  it('applies season over weekend over base', () => {
    expect(nightPrice(rates, '2026-06-10')).toBe(100) // Wednesday
    expect(nightPrice(rates, '2026-06-12')).toBe(150) // Friday
    expect(nightPrice(rates, '2026-06-13')).toBe(150) // Saturday
    expect(nightPrice(rates, '2026-06-14')).toBe(100) // Sunday
    expect(nightPrice(rates, '2026-12-18')).toBe(300) // Friday in season
  })

  it('handles a season crossing the year end, both ends included', () => {
    expect(nightPrice(rates, '2026-12-14')).toBe(100)
    expect(nightPrice(rates, '2026-12-15')).toBe(300)
    expect(nightPrice(rates, '2027-01-15')).toBe(300)
    expect(nightPrice(rates, '2027-01-17')).toBe(100)
  })

  it('adds up the nights, without the check-out day', () => {
    const price = priceStay(rates, { checkIn: '2026-06-11', checkOut: '2026-06-13' })
    expect(price.nights).toHaveLength(2)
    expect(price.total).toBe(250)
    expect(lowestPrice(rates)).toBe(100)
  })
})

describe('booking rules', () => {
  const today = '2026-11-30'
  const stay = { checkIn: '2026-12-01', checkOut: '2026-12-03', adults: 2, children: 0 }

  it.each([
    [{}, null],
    [{ checkIn: today }, null],
    [{ checkIn: 'x' }, 'invalidDates'],
    [{ checkIn: '2026-11-29' }, 'checkInPast'],
    [{ checkOut: '2026-12-01' }, 'checkOutBeforeCheckIn'],
    [{ checkOut: '2026-12-31' }, null],
    [{ checkOut: '2027-01-01' }, 'tooManyNights'],
    [{ checkIn: '2027-12-01', checkOut: '2027-12-02' }, 'tooFarAhead'],
    [{ adults: 0 }, 'invalidGuests'],
    [{ adults: 1.5 }, 'invalidGuests'],
    [{ adults: NaN }, 'invalidGuests'],
    [{ children: -1 }, 'invalidGuests'],
  ])('%j → %s', (change, expected) => {
    expect(validateStay({ ...stay, ...change }, today)).toBe(expected)
  })

  it('counts children towards the capacity', () => {
    const room = { maxAdults: 2, maxChildren: 2, maxGuests: 3 }
    expect(fitsRoom(room, { adults: 2, children: 1 })).toBe(true)
    expect(fitsRoom(room, { adults: 2, children: 2 })).toBe(false)
    expect(fitsRoom(room, { adults: 3, children: 0 })).toBe(false)
  })

  it('validates the guest', () => {
    expect(
      validateGuest({ fullName: 'Ana Ruiz', email: 'ana@example.com', phone: '+57 300 1234567' }),
    ).toEqual({})
    expect(validateGuest({ fullName: '', email: '', phone: '' })).toEqual({
      fullName: 'required',
      email: 'required',
      phone: 'required',
    })
    expect(validateGuest({ fullName: 'A', email: 'a@b', phone: '------' })).toEqual({
      fullName: 'invalid',
      email: 'invalid',
      phone: 'invalid',
    })
  })
})
