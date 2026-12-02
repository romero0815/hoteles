import type { Occupants } from '@/domain/booking'
import { countNights, type StayRange } from '@/domain/stayDates'
import type { Dictionary } from '@/i18n/dictionaries'
import { plural } from '@/lib/format'

/** `3 noches` */
export function nightsText(range: StayRange, { booking }: Dictionary): string {
  return plural(countNights(range), booking.nightOne, booking.nightMany)
}

/** `2 adultos, 1 niño` */
export function occupantsText({ adults, children }: Occupants, { booking }: Dictionary): string {
  return [
    plural(adults, booking.adultOne, booking.adultMany),
    ...(children ? [plural(children, booking.childOne, booking.childMany)] : []),
  ].join(', ')
}
