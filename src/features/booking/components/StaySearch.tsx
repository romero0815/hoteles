'use client'

import Form from 'next/form'
import { useState, useSyncExternalStore } from 'react'

import { fieldControl, fieldLabel, primaryButton } from '@/components/ui/styles'
import type { Stay } from '@/domain/booking'
import { MAX_ADULTS, MAX_ADVANCE_DAYS, MAX_CHILDREN, MAX_NIGHTS } from '@/domain/bookingRules'
import { addDays, isStayDate, todayIn } from '@/domain/stayDates'
import type { Dictionary } from '@/i18n/dictionaries'

type Props = {
  action: string
  labels: Dictionary['booking']
  timeZone: string
  initial?: Stay | null
  /** Keeps the visitor's chosen room in the search. */
  room?: string
  /** `glass` sits over a photo; `card` over a plain surface. */
  variant?: 'glass' | 'card'
}

const subscribe = () => () => {}

/** Search form. It is a plain GET form: without JavaScript the server validates everything. */
export function StaySearch({ action, labels, timeZone, initial, room, variant = 'card' }: Props) {
  const label = variant === 'glass' ? 'block text-sm font-semibold text-white' : fieldLabel
  const [checkIn, setCheckIn] = useState(initial?.checkIn ?? '')
  const [checkOut, setCheckOut] = useState(initial?.checkOut ?? '')
  // Read in the browser: on a static page the server's "today" would be the build day.
  const today = useSyncExternalStore(
    subscribe,
    () => todayIn(timeZone, new Date()),
    () => '',
  )

  const changeCheckIn = (value: string) => {
    setCheckIn(value)
    if (isStayDate(value) && (!checkOut || checkOut <= value)) setCheckOut(addDays(value, 1))
  }

  return (
    <Form
      action={action}
      aria-label={labels.searchLabel}
      className={`grid grid-cols-2 gap-3 rounded-[2rem] p-4 shadow-2xl sm:p-5 lg:grid-cols-[1fr_1fr_7rem_7rem_auto] lg:items-end ${variant === 'glass' ? 'bg-night/55 ring-1 ring-white/25 backdrop-blur-xl' : 'bg-surface text-ink ring-1 ring-line'}`}
    >
      <label className={label}>
        {labels.checkIn}
        <input
          type="date"
          name="checkIn"
          required
          value={checkIn}
          min={today || undefined}
          max={today ? addDays(today, MAX_ADVANCE_DAYS) : undefined}
          onChange={(event) => changeCheckIn(event.target.value)}
          className={fieldControl}
        />
      </label>
      <label className={label}>
        {labels.checkOut}
        <input
          type="date"
          name="checkOut"
          required
          value={checkOut}
          min={isStayDate(checkIn) ? addDays(checkIn, 1) : today || undefined}
          max={isStayDate(checkIn) ? addDays(checkIn, MAX_NIGHTS) : undefined}
          onChange={(event) => setCheckOut(event.target.value)}
          className={fieldControl}
        />
      </label>
      <label className={label}>
        {labels.adults}
        <select name="adults" defaultValue={initial?.adults || 2} className={fieldControl}>
          {Array.from({ length: MAX_ADULTS }, (_, i) => (
            <option key={i}>{i + 1}</option>
          ))}
        </select>
      </label>
      <label className={label}>
        {labels.children}
        <select name="children" defaultValue={initial?.children || 0} className={fieldControl}>
          {Array.from({ length: MAX_CHILDREN + 1 }, (_, i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
      </label>
      {room ? <input type="hidden" name="room" value={room} /> : null}
      <button type="submit" className={`${primaryButton} col-span-2 min-h-12 lg:col-span-1`}>
        {labels.search}
      </button>
    </Form>
  )
}
