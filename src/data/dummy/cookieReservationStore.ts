import { cookies } from 'next/headers'

import type { ReservationStore } from './bookingRepository'
import { decodeReservations, encodeReservations } from './reservationCookie'

const COOKIE_NAME = 'demo_reservations'
const SEVEN_DAYS = 7 * 24 * 60 * 60

/** Reservations of this browser. `write` only works inside a Server Action. */
export const cookieReservationStore: ReservationStore = {
  async read() {
    return decodeReservations((await cookies()).get(COOKIE_NAME)?.value)
  },
  async write(reservations) {
    ;(await cookies()).set(COOKIE_NAME, encodeReservations(reservations), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SEVEN_DAYS,
    })
  },
}
