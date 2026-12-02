import type { Stay } from '@/domain/booking'
import type { StayPrice } from '@/domain/pricing'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { formatDate, formatMoney } from '@/lib/format'

import { nightsText, occupantsText } from './stayText'

type Props = {
  stay: Stay
  roomName: string
  price: StayPrice
  locale: Locale
  dictionary: Dictionary
}

/** Room, dates, guests, price per night and total. */
export function StaySummary({ stay, roomName, price, locale, dictionary }: Props) {
  const labels = dictionary.booking
  const rows = [
    [labels.room, roomName],
    [labels.checkIn, formatDate(stay.checkIn, locale)],
    [labels.checkOut, formatDate(stay.checkOut, locale)],
    [labels.guests, occupantsText(stay, dictionary)],
  ]
  return (
    <>
      <dl className="space-y-2">
        {rows.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-4">
            <dt className="text-ink-muted">{term}</dt>
            <dd className="text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <details className="mt-4 border-t border-line pt-3">
        <summary className="min-h-8 cursor-pointer rounded font-medium text-lagoon">
          {labels.priceDetail}
        </summary>
        <ul className="mt-2 space-y-1 text-sm">
          {price.nights.map((night) => (
            <li key={night.night} className="flex justify-between gap-4">
              <span>{formatDate(night.night, locale)}</span>
              <span className="tabular-nums">{formatMoney(night.price, locale)}</span>
            </li>
          ))}
        </ul>
      </details>
      <p className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 border-t border-line pt-4">
        <span>{labels.totalFor.replace('{nights}', nightsText(stay, dictionary))}</span>
        <strong className="text-2xl tabular-nums" data-testid="stay-total">
          {formatMoney(price.total, locale)}
        </strong>
      </p>
    </>
  )
}
