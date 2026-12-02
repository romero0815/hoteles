import Link from 'next/link'

import { SiteImage } from '@/components/SiteImage'
import { primaryButton, textLink } from '@/components/ui/styles'
import type { Stay } from '@/domain/booking'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { fill, formatDate, formatMoney, plural } from '@/lib/format'
import { localizedPath } from '@/lib/localePath'
import { roomPath } from '@/lib/seo'

import { search } from '../index'
import type { RoomOffer } from '../searchAvailability'
import { stayQuery } from '../stayParams'
import { nightsText, occupantsText } from './stayText'

type Props = { stay: Stay; preferredRoom: string; locale: Locale; dictionary: Dictionary }

const FEW_UNITS = 2

/** Asks for availability on every request: it is never cached. */
export async function SearchResults({ stay, preferredRoom, locale, dictionary }: Props) {
  const labels = dictionary.booking
  const result = await search(stay, locale)

  if (!result.ok) {
    return (
      <p role="alert" className="rounded-lg border-l-4 border-danger bg-danger-surface p-4 text-lg">
        {labels.errors[result.error]}
      </p>
    )
  }

  const { available, soldOut, alternatives } = result
  const summary = fill(labels.summaryStay, {
    checkIn: formatDate(stay.checkIn, locale),
    checkOut: formatDate(stay.checkOut, locale),
    nights: nightsText(stay, dictionary),
    guests: occupantsText(stay, dictionary),
  })

  if (!available.length) {
    const fits = soldOut.length > 0
    return (
      <div role="status">
        <h2 className="text-3xl">{fits ? labels.noneTitle : labels.noneFitTitle}</h2>
        <p className="mt-2 text-ink-muted">{summary}</p>
        <p className="mt-4 text-lg">{fits ? labels.noneBody : labels.noneFitBody}</p>
        {alternatives.length ? (
          <>
            <h3 className="mt-8 text-xl font-bold">{labels.alternatives}</h3>
            <ul className="mt-3 flex flex-wrap gap-3">
              {alternatives.map((range) => (
                <li key={range.checkIn}>
                  <Link
                    href={`${localizedPath(locale, 'booking')}?${stayQuery({ ...stay, ...range })}`}
                    className="flex min-h-12 items-center rounded-lg border border-ink px-4 py-2 font-semibold hover:bg-surface-muted"
                  >
                    {formatDate(range.checkIn, locale)} – {formatDate(range.checkOut, locale)}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    )
  }

  // The room the visitor came from goes first.
  const offers = [...available].sort(
    (a, b) => Number(b.room.slug === preferredRoom) - Number(a.room.slug === preferredRoom),
  )
  return (
    <>
      <div role="status">
        <h2 className="text-3xl">
          {plural(available.length, labels.resultsOne, labels.resultsMany)}
        </h2>
        <p className="mt-2 text-ink-muted">{summary}</p>
      </div>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {offers.map((offer) => (
          <li key={offer.room.id}>
            <Offer offer={offer} stay={stay} locale={locale} dictionary={dictionary} />
          </li>
        ))}
        {soldOut.map((room) => (
          <li key={room.id} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-6">
            <h3 className="text-xl text-ink-muted">{room.name}</h3>
            <p className="font-medium text-ink-muted">{labels.soldOut}</p>
          </li>
        ))}
      </ul>
    </>
  )
}

function Offer({
  offer: { room, unitsLeft, price },
  stay,
  locale,
  dictionary,
}: { offer: RoomOffer } & Pick<Props, 'stay' | 'locale' | 'dictionary'>) {
  const labels = dictionary.booking
  const [image] = room.images
  return (
    <article className="grid gap-5 py-6 sm:grid-cols-[14rem_1fr] lg:grid-cols-[18rem_1fr_auto] lg:gap-8">
      {image ? (
        <SiteImage
          image={image}
          sizes="(min-width: 1024px) 288px, (min-width: 640px) 224px, 100vw"
          className="aspect-[3/2] w-full rounded-sm object-cover"
        />
      ) : null}
      <div>
        <h3 className="font-display text-2xl">{room.name}</h3>
        <p className="mt-1 text-ink-muted">{room.summary}</p>
        <p className="mt-2">
          {room.bed}, {room.sizeM2} m²
        </p>
        <p className="mt-2">
          <Link
            href={`${localizedPath(locale, roomPath(room.slug))}?${stayQuery(stay)}`}
            className={textLink}
          >
            {dictionary.rooms.view}
            <span className="sr-only">: {room.name}</span>
          </Link>
        </p>
      </div>
      <div className="sm:col-start-2 lg:col-start-auto lg:text-right">
        {unitsLeft <= FEW_UNITS ? (
          <p className="font-bold text-danger">
            {plural(unitsLeft, labels.lastOne, labels.lastMany)}
          </p>
        ) : null}
        <p className="text-2xl font-bold tabular-nums">{formatMoney(price.total, locale)}</p>
        <p className="text-sm text-ink-muted">
          {fill(labels.totalFor, { nights: nightsText(stay, dictionary) })}
        </p>
        <Link
          href={`${localizedPath(locale, 'booking/checkout')}?${stayQuery(stay, room.slug)}`}
          className={`${primaryButton} mt-3 w-full sm:w-auto`}
        >
          {fill(labels.choose, { name: room.name })}
        </Link>
      </div>
    </article>
  )
}
