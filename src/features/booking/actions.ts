'use server'

import { redirect } from 'next/navigation'

import type { GuestDetails } from '@/domain/booking'
import type { GuestErrors } from '@/domain/bookingRules'
import { defaultLocale, isLocale } from '@/i18n/config'
import { localizedPath } from '@/lib/localePath'

import { reserve } from './index'
import { parseRoom, parseStay, type RawParams } from './stayParams'

export type CheckoutState = {
  status: 'idle' | 'invalid_guest' | 'price_changed' | 'invalid_stay' | 'sold_out'
  errors: GuestErrors
  values: GuestDetails
  /** Total to confirm: the one on screen, or the new one after a price change. */
  total: number
}

export async function confirmReservation(
  previous: CheckoutState,
  form: FormData,
): Promise<CheckoutState> {
  const field = (name: string): string => {
    const value = form.get(name)
    return typeof value === 'string' ? value.trim() : ''
  }
  const rawLocale = field('locale')
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale
  const params: RawParams = Object.fromEntries(
    ['checkIn', 'checkOut', 'adults', 'children', 'room'].map((name) => [name, field(name)]),
  )
  const values = { fullName: field('fullName'), email: field('email'), phone: field('phone') }
  const stay = parseStay(params)
  const base = { ...previous, errors: {}, values }
  if (!stay) return { ...base, status: 'invalid_stay' }

  const outcome = await reserve(
    {
      requestId: field('requestId'),
      roomSlug: parseRoom(params),
      shownTotal: Number(field('total')),
      stay,
      guest: values,
    },
    locale,
  )
  if (outcome.status === 'confirmed') {
    redirect(localizedPath(locale, `booking/confirmation/${outcome.reservation.code}`))
  }
  return {
    ...base,
    status: outcome.status,
    errors: outcome.status === 'invalid_guest' ? outcome.errors : {},
    total: outcome.status === 'price_changed' ? outcome.total : previous.total,
  }
}
