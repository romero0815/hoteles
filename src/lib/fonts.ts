import { Figtree, Fraunces } from 'next/font/google'

/**
 * Downloaded at build time and served from this site. Fraunces' SOFT axis
 * rounds the serif at heavy weights: hotel elegance with a friendly, chunky voice.
 */
const display = Fraunces({
  subsets: ['latin'],
  axes: ['SOFT', 'WONK', 'opsz'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
})
const body = Figtree({ subsets: ['latin'], variable: '--font-figtree', display: 'swap' })

export const fontVariables = `${display.variable} ${body.variable}`
