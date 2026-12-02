/** Calendar date without time, `YYYY-MM-DD`. Stays are half-open: [checkIn, checkOut). */
export type StayDate = string
export type StayRange = { checkIn: StayDate; checkOut: StayDate }

const DAY_MS = 86_400_000
const PATTERN = /^\d{4}-\d{2}-\d{2}$/

const toUtc = (date: StayDate): number => Date.parse(`${date}T00:00:00Z`)
const fromUtc = (ms: number): StayDate => new Date(ms).toISOString().slice(0, 10)

/** A real calendar date: `2026-02-30` is rejected. */
export function isStayDate(value: string): boolean {
  if (!PATTERN.test(value)) return false
  const ms = toUtc(value)
  return !Number.isNaN(ms) && fromUtc(ms) === value
}

export function addDays(date: StayDate, days: number): StayDate {
  return fromUtc(toUtc(date) + days * DAY_MS)
}

export function countNights({ checkIn, checkOut }: StayRange): number {
  return Math.round((toUtc(checkOut) - toUtc(checkIn)) / DAY_MS)
}

export function eachNight(range: StayRange): StayDate[] {
  return Array.from({ length: Math.max(0, countNights(range)) }, (_, i) =>
    addDays(range.checkIn, i),
  )
}

/** 0 = Sunday … 6 = Saturday. */
export function dayOfWeek(date: StayDate): number {
  return new Date(toUtc(date)).getUTCDay()
}

/** Today's date in the hotel's time zone, whatever the server's one is. */
export function todayIn(timeZone: string, now: Date): StayDate {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return `${part('year')}-${part('month')}-${part('day')}`
}
