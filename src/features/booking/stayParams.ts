import type { Stay } from '@/domain/booking'

export type RawParams = Record<string, string | string[] | undefined>

const first = (value: string | string[] | undefined): string =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? ''

const count = (value: string, fallback: number): number =>
  value === '' ? fallback : /^\d{1,2}$/.test(value) ? Number(value) : NaN

/** Stay of a search URL. `null` when there is no search at all; not validated yet. */
export function parseStay(params: RawParams): Stay | null {
  const checkIn = first(params.checkIn)
  const checkOut = first(params.checkOut)
  if (!checkIn && !checkOut) return null
  return {
    checkIn,
    checkOut,
    adults: count(first(params.adults), 2),
    children: count(first(params.children), 0),
  }
}

export function parseRoom(params: RawParams): string {
  return first(params.room)
}

/** Query of a stay. The URL never carries personal data. */
export function stayQuery(stay: Stay, room?: string): string {
  return new URLSearchParams({
    checkIn: stay.checkIn,
    checkOut: stay.checkOut,
    adults: String(stay.adults),
    children: String(stay.children),
    ...(room ? { room } : {}),
  }).toString()
}
