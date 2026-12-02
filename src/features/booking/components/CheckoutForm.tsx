'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef } from 'react'

import { fieldControl, fieldLabel, primaryButton, textLink } from '@/components/ui/styles'
import type { GuestDetails, Stay } from '@/domain/booking'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { fill, formatMoney } from '@/lib/format'

import { type CheckoutState, confirmReservation } from '../actions'

type Props = {
  stay: Stay
  room: { slug: string; name: string }
  total: number
  requestId: string
  searchHref: string
  locale: Locale
  labels: Dictionary['booking']
}

const FIELDS = [
  { name: 'fullName', type: 'text', autoComplete: 'name' },
  { name: 'email', type: 'email', autoComplete: 'email' },
  { name: 'phone', type: 'tel', autoComplete: 'tel' },
] as const satisfies { name: keyof GuestDetails; type: string; autoComplete: string }[]

export function CheckoutForm({ stay, room, total, requestId, searchHref, locale, labels }: Props) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(confirmReservation, {
    status: 'idle',
    errors: {},
    values: { fullName: '', email: '', phone: '' },
    total,
  })
  const message = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state.status !== 'idle') message.current?.focus()
  }, [state])

  const texts: Record<Exclude<CheckoutState['status'], 'idle'>, string> = {
    invalid_guest: labels.reviewFields,
    price_changed: fill(labels.priceChanged, { total: formatMoney(state.total, locale) }),
    invalid_stay: labels.invalidNow,
    sold_out: fill(labels.soldOutNow, { name: room.name }),
  }
  const hidden = { locale, room: room.slug, requestId, total: state.total, ...stay }

  return (
    <form action={action} noValidate className="space-y-5">
      {state.status !== 'idle' ? (
        <div
          ref={message}
          tabIndex={-1}
          role="alert"
          className="rounded-lg border-l-4 border-danger bg-danger-surface p-4"
        >
          <p>{texts[state.status]}</p>
          {state.status === 'sold_out' || state.status === 'invalid_stay' ? (
            <p className="mt-2">
              <Link href={searchHref} className={textLink}>
                {labels.seeOthers}
              </Link>
            </p>
          ) : null}
        </div>
      ) : null}

      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}

      {FIELDS.map(({ name, type, autoComplete }) => {
        const error = state.errors[name]
        return (
          <div key={name}>
            <label htmlFor={name} className={fieldLabel}>
              {labels[name]}
            </label>
            <input
              id={name}
              name={name}
              type={type}
              autoComplete={autoComplete}
              required
              defaultValue={state.values[name]}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${name}-error` : undefined}
              className={fieldControl}
            />
            {error ? (
              <p id={`${name}-error`} className="mt-1 text-sm font-medium text-danger">
                {labels.fieldErrors[name][error]}
              </p>
            ) : null}
          </div>
        )
      })}

      <p className="text-sm text-ink-muted">{labels.privacy}</p>
      <button type="submit" disabled={pending} className={`${primaryButton} w-full sm:w-auto`}>
        {pending ? labels.confirming : labels.confirm}
      </button>
    </form>
  )
}
