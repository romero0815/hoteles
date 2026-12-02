import type { Reservation } from '@/domain/booking'
import { MAX_NIGHTS } from '@/domain/bookingRules'
import { countNights, eachNight, isStayDate } from '@/domain/stayDates'

export const MAX_STORED_RESERVATIONS = 5

/** No personal data: only what availability and the confirmation page need. */
type Stored = [
  code: string,
  requestId: string,
  roomTypeId: string,
  checkIn: string,
  checkOut: string,
  adults: number,
  children: number,
  prices: number[],
]

/** Compact base64url JSON, so five 30-night reservations stay below 4 KB. */
export function encodeReservations(reservations: readonly Reservation[]): string {
  const stored: Stored[] = reservations
    .slice(-MAX_STORED_RESERVATIONS)
    .map((r) => [
      r.code,
      r.requestId,
      r.roomTypeId,
      r.checkIn,
      r.checkOut,
      r.adults,
      r.children,
      r.nights.map(({ price }) => price),
    ])
  return Buffer.from(JSON.stringify(stored)).toString('base64url')
}

const isNatural = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0

function decodeOne(value: unknown): Reservation | null {
  if (!Array.isArray(value)) return null
  const [code, requestId, roomTypeId, checkIn, checkOut, adults, children, prices] =
    value as unknown[]
  if (
    typeof code !== 'string' ||
    !/^[2-9A-Z]{8}$/.test(code) ||
    typeof requestId !== 'string' ||
    typeof roomTypeId !== 'string' ||
    typeof checkIn !== 'string' ||
    typeof checkOut !== 'string' ||
    !isStayDate(checkIn) ||
    !isStayDate(checkOut) ||
    checkOut <= checkIn ||
    !isNatural(adults) ||
    !isNatural(children) ||
    !Array.isArray(prices) ||
    !prices.every(isNatural)
  ) {
    return null
  }
  const nights = countNights({ checkIn, checkOut })
  if (nights > MAX_NIGHTS || prices.length !== nights) return null
  return {
    code,
    requestId,
    roomTypeId,
    checkIn,
    checkOut,
    adults,
    children,
    status: 'confirmed',
    nights: eachNight({ checkIn, checkOut }).map((night, i) => ({ night, price: prices[i] ?? 0 })),
    total: prices.reduce((sum, price) => sum + price, 0),
  }
}

/** The cookie can be edited by the visitor: anything malformed is dropped. */
export function decodeReservations(value: string | undefined): Reservation[] {
  if (!value) return []
  try {
    const parsed: unknown = JSON.parse(Buffer.from(value, 'base64url').toString('utf8'))
    if (!Array.isArray(parsed)) return []
    return parsed
      .slice(-MAX_STORED_RESERVATIONS)
      .map(decodeOne)
      .filter((reservation) => reservation !== null)
  } catch {
    return []
  }
}
