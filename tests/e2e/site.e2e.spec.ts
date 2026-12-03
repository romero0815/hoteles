import { expect, test } from '@playwright/test'

import {
  checkoutUrl,
  expectNoHorizontalScroll,
  expectNoSeriousA11yViolations,
  stayUrl,
} from './helpers'

const PAGES = [
  '/es',
  '/en',
  '/es/rooms',
  '/es/rooms/horizonte',
  '/es/experiences',
  '/es/gallery',
  '/es/location',
  '/es/credits',
  '/es/booking',
  stayUrl(9, 2),
  stayUrl(41, 2),
  checkoutUrl(60, 2, 'brisa'),
  '/es/booking/confirmation/ABCD2345',
  '/es/nope',
]

for (const path of PAGES) {
  test(`accessible and without errors: ${path}`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error' && !message.text().includes('404')) errors.push(message.text())
    })
    await page.goto(path)
    await expect(page.locator('h1')).toHaveCount(1)
    await expectNoSeriousA11yViolations(page)
    expect(errors).toEqual([])

    for (const width of [320, 360, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      await expectNoHorizontalScroll(page)
    }
    await page.setViewportSize({ width: 360, height: 800 })
    await expectNoSeriousA11yViolations(page)
  })
}

test('every page in the sitemap exists and declares its languages', async ({ page, request }) => {
  const xml = await (await request.get('/sitemap.xml')).text()
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url ?? '').pathname)
  expect(urls).toHaveLength(20)
  for (const url of urls) {
    const response = await page.goto(url)
    expect(response?.status(), url).toBe(200)
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', new RegExp(`${url}$`))
    await expect(page.locator('link[rel=alternate][hreflang]')).toHaveCount(3)
  }
})

test('booking pages are not indexed', async ({ page }) => {
  for (const path of ['/es/booking', checkoutUrl(60, 2, 'brisa')]) {
    await page.goto(path)
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/)
  }
})

test('unknown languages, pages and rooms are 404; / goes to /es', async ({ page }) => {
  for (const path of ['/fr', '/fr/rooms', '/es/nope', '/es/rooms/nope']) {
    expect((await page.goto(path))?.status(), path).toBe(404)
    await expect(page.locator('h1')).toBeVisible()
  }
  await page.goto('/')
  await expect(page).toHaveURL(/\/es$/)
})

test('sends security headers', async ({ request }) => {
  const headers = (await request.get('/es')).headers()
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['x-powered-by']).toBeUndefined()
})

test('mobile menu opens, closes with Escape and after navigating', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/es')
  await page.getByRole('button', { name: 'Abrir menú' }).click()
  const link = page.getByRole('navigation', { name: 'Navegación principal' }).getByText('Galería')
  await expect(link).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(link).toBeHidden()
  await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeFocused()
  await page.getByRole('button', { name: 'Abrir menú' }).click()
  await link.click()
  await expect(page).toHaveURL(/\/es\/gallery$/)
  await expect(link).toBeHidden()
})

test('gallery filters and the viewer works with the keyboard', async ({ page }) => {
  await page.goto('/es/gallery')
  const photos = page.getByRole('button', { name: /^Ampliar/ })
  await expect(photos).toHaveCount(20)
  await page.getByRole('button', { name: 'Playa', exact: true }).click()
  await expect(photos).toHaveCount(6)
  await photos.first().click()
  const viewer = page.getByRole('dialog', { name: 'Visor de fotos' })
  await expect(viewer.getByText('Foto 1 de 6')).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(viewer.getByText('Foto 6 de 6')).toBeVisible()
  await expectNoSeriousA11yViolations(page)
  await page.keyboard.press('Escape')
  await expect(viewer).toBeHidden()
  await expect(photos.first()).toBeFocused()
})

test('rooms can be filtered by number of guests', async ({ page }) => {
  await page.goto('/es/rooms')
  await page.getByLabel('Personas').selectOption('4')
  await expect(page.getByRole('main').getByRole('article')).toHaveCount(2)
})

test('reviews: each comment is read once and is marked as an example', async ({ page }) => {
  await page.goto('/es')
  const section = page.getByRole('region', { name: 'Lo que cuentan quienes ya vinieron' })
  await expect(section.getByRole('figure')).toHaveCount(10)
  await expect(section.getByText('Comentarios de ejemplo')).toBeVisible()
  await expect(section.getByRole('figure').filter({ hasText: '4 de 5 estrellas' })).toHaveCount(2)
})

test.describe('with motion', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('the reviews scroll by themselves and stop with the pause button', async ({ page }) => {
    await page.goto('/es')
    const row = page
      .locator(
        '#reviews-title ~ * .animate-marquee, section[aria-labelledby=reviews-title] .animate-marquee',
      )
      .first()
    await expect(row).toHaveCSS('animation-play-state', 'running')
    await page.getByRole('button', { name: 'Pausar animaciones' }).click()
    await expect(row).toHaveCSS('animation-play-state', 'paused')
  })
})
