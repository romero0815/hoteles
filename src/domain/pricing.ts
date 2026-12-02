import type { RoomRates, SeasonRate } from './content'
import { dayOfWeek, eachNight, type StayDate, type StayRange } from './stayDates'

export type NightPrice = { night: StayDate; price: number }
export type StayPrice = { nights: NightPrice[]; total: number }

const FRIDAY = 5
const SATURDAY = 6

function inSeason(date: StayDate, { from, to }: SeasonRate): boolean {
  const day = date.slice(5)
  return from <= to ? day >= from && day <= to : day >= from || day <= to
}

/** Season, then weekend (Friday and Saturday nights), then base price. */
export function nightPrice(rates: RoomRates, night: StayDate): number {
  const season = rates.seasons.find((rule) => inSeason(night, rule))
  if (season) return season.price
  const day = dayOfWeek(night)
  return day === FRIDAY || day === SATURDAY ? rates.weekend : rates.base
}

export function priceStay(rates: RoomRates, range: StayRange): StayPrice {
  const nights = eachNight(range).map((night) => ({ night, price: nightPrice(rates, night) }))
  return { nights, total: nights.reduce((sum, { price }) => sum + price, 0) }
}

/** Lowest price a night can have, for "from" labels. */
export function lowestPrice(rates: RoomRates): number {
  return Math.min(rates.base, rates.weekend, ...rates.seasons.map(({ price }) => price))
}
