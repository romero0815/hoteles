import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

import { addDays, todayIn } from '../../src/domain/stayDates'

/** Date `days` from today at the hotel; the simulated occupancy uses the same reference. */
export const inDays = (days: number) => addDays(todayIn('America/Bogota', new Date()), days)

export const stayUrl = (from: number, nights: number, extra = '') =>
  `/es/booking?checkIn=${inDays(from)}&checkOut=${inDays(from + nights)}&adults=2&children=0${extra}`

export const checkoutUrl = (from: number, nights: number, room: string) =>
  stayUrl(from, nights, `&room=${room}`).replace('/booking?', '/booking/checkout?')

export async function fillGuest(page: Page): Promise<void> {
  await page.getByLabel('Nombre completo').fill('Ana Ruiz')
  await page.getByLabel('Correo electrónico').fill('ana@example.com')
  await page.getByLabel('Teléfono').fill('+57 300 123 4567')
}

/** No serious or critical WCAG 2.2 AA violations reported by axe. */
export async function expectNoSeriousA11yViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  const serious = results.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  )
  expect(
    serious.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target).join(' | ')})`),
  ).toEqual([])
}

export async function expectNoHorizontalScroll(page: Page): Promise<void> {
  const [overflow, culprit] = await page.evaluate(() => {
    const width = document.documentElement.clientWidth
    // Elements inside a clipping ancestor cannot cause page scroll.
    const clipped = (element: Element): boolean => {
      for (
        let node = element.parentElement;
        node && node !== document.body;
        node = node.parentElement
      ) {
        if (getComputedStyle(node).overflowX !== 'visible') return true
      }
      return false
    }
    const widest = [...document.querySelectorAll('body *')]
      .filter((element) => !clipped(element))
      .map((element) => ({ element, right: element.getBoundingClientRect().right }))
      .sort((a, b) => b.right - a.right)[0]
    const name = widest
      ? `${widest.element.outerHTML.slice(0, 160)} right=${Math.round(widest.right)}`
      : ''
    return [document.documentElement.scrollWidth - width, `${width}px: ${name}`] as const
  })
  // The message names the element that sticks out the most.
  expect(overflow, `${page.url()} ${culprit}`).toBeLessThanOrEqual(0)
}
