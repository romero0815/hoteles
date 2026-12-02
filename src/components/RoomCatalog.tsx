'use client'

import { useState } from 'react'

import type { RoomType } from '@/domain/content'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { fill } from '@/lib/format'

import { RoomCard } from './RoomCard'
import { fieldControl, fieldLabel } from './ui/styles'

type Props = { rooms: RoomType[]; locale: Locale; dictionary: Dictionary }

const ALL = 0

/** Room list filtered by the number of guests. */
export function RoomCatalog({ rooms, locale, dictionary }: Props) {
  const [guests, setGuests] = useState(ALL)
  const labels = dictionary.rooms
  const options = [...new Set(rooms.map((room) => room.maxGuests))].sort((a, b) => a - b)
  return (
    <>
      <label className={`${fieldLabel} mb-10 max-w-56`}>
        {labels.filter}
        <select
          value={guests}
          onChange={(event) => setGuests(Number(event.target.value))}
          className={fieldControl}
        >
          <option value={ALL}>{labels.filterAll}</option>
          {options.map((count) => (
            <option key={count} value={count}>
              {fill(labels.filterGuests, { count })}
            </option>
          ))}
        </select>
      </label>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rooms
          .filter((room) => room.maxGuests >= guests)
          .map((room, index) => (
            <li key={room.id}>
              <RoomCard
                room={room}
                locale={locale}
                dictionary={dictionary}
                headingLevel="h2"
                index={index}
                sizes="(min-width: 640px) 50vw, 100vw"
              />
            </li>
          ))}
      </ul>
    </>
  )
}
