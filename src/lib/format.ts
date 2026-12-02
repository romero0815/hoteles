import type { StayDate } from '@/domain/stayDates'
import type { Locale } from '@/i18n/config'

const NUMBER_LOCALES: Record<Locale, string> = { es: 'es-CO', en: 'en-US' }
const DATE_LOCALES: Record<Locale, string> = { es: 'es-CO', en: 'en-GB' }

/** Whole Colombian pesos: `$ 380.000` / `COP 380,000`. */
export function formatMoney(value: number, locale: Locale): string {
  return new Intl.NumberFormat(NUMBER_LOCALES[locale], {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(value)
}

/** `mar, 1 de dic de 2026`: UTC because a stay date has no time. */
export function formatDate(date: StayDate, locale: Locale): string {
  return new Intl.DateTimeFormat(DATE_LOCALES[locale], {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`))
}

/** `40 m`, `1,2 km`. */
export function formatDistance(meters: number, locale: Locale): string {
  const inKm = meters >= 1000
  return new Intl.NumberFormat(NUMBER_LOCALES[locale], {
    style: 'unit',
    unit: inKm ? 'kilometer' : 'meter',
    maximumFractionDigits: 1,
  }).format(inKm ? meters / 1000 : meters)
}

/** Fills `{name}` placeholders of a dictionary text. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )
}

/** `1 noche` / `3 noches` from a singular and a `{count}` plural text. */
export function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : fill(many, { count })
}
