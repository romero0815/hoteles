import { expect, test } from '@playwright/test'

import { checkoutUrl, fillGuest, inDays, stayUrl } from './helpers'

test('books a room from the home page', async ({ page }) => {
  await page.goto('/es')
  const search = page.getByRole('main')
  await search.getByLabel('Entrada').fill(inDays(60))
  // Choosing the check-in proposes the next day as check-out.
  await expect(search.getByLabel('Salida')).toHaveValue(inDays(61))
  await search.getByLabel('Salida').fill(inDays(62))
  await search.getByRole('button', { name: 'Buscar disponibilidad' }).click()

  await expect(page.getByRole('heading', { name: '4 habitaciones disponibles' })).toBeVisible()
  await page.getByRole('link', { name: 'Elegir Suite Horizonte' }).click()

  await expect(page.getByRole('heading', { name: 'Confirma tu reserva' })).toBeVisible()
  const total = await page.getByTestId('stay-total').innerText()
  await fillGuest(page)
  await page.getByRole('button', { name: 'Confirmar reserva' }).click()

  await expect(page.getByRole('heading', { name: 'Reserva confirmada' })).toBeVisible()
  await expect(page.getByTestId('booking-code')).toHaveText(/^[2-9A-Z]{8}$/)
  await expect(page.getByTestId('stay-total')).toHaveText(total)
  expect(page.url()).not.toContain('ana')

  // It survives a reload, and no personal data is kept in cookies.
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Reserva confirmada' })).toBeVisible()
  const [cookie] = await page.context().cookies()
  expect(cookie?.httpOnly).toBe(true)
  expect(Buffer.from(cookie?.value ?? '', 'base64url').toString()).not.toMatch(/ana|example/i)
})

test('a confirmation is not visible from another browser', async ({ page, browser }) => {
  await page.goto(checkoutUrl(70, 1, 'brisa'))
  await fillGuest(page)
  await page.getByRole('button', { name: 'Confirmar reserva' }).click()
  await expect(page.getByTestId('booking-code')).toBeVisible()

  const other = await browser.newPage()
  await other.goto(page.url())
  await expect(other.getByRole('heading', { name: 'No encontramos esa reserva' })).toBeVisible()
  await other.close()
})

test('validates the guest and keeps what was typed', async ({ page }) => {
  await page.goto(checkoutUrl(60, 2, 'brisa'))
  await page.getByLabel('Nombre completo').fill('Ana Ruiz')
  await page.getByLabel('Correo electrónico').fill('ana@')
  await page.getByRole('button', { name: 'Confirmar reserva' }).click()
  await expect(page.locator('form [role=alert]')).toBeFocused()
  await expect(page.getByText('Revisa el correo')).toBeVisible()
  await expect(page.getByText('Escribe un teléfono.')).toBeVisible()
  await expect(page.getByLabel('Nombre completo')).toHaveValue('Ana Ruiz')
  await expect(page.getByLabel('Correo electrónico')).toHaveAttribute('aria-invalid', 'true')
})

test('the last unit is lost while two tabs confirm it', async ({ page, context }) => {
  // Ceiba has one unit left from day 5 to day 15.
  const url = checkoutUrl(6, 2, 'ceiba')
  const second = await context.newPage()
  await page.goto(url)
  await second.goto(url)
  for (const tab of [page, second]) await fillGuest(tab)

  await page.getByRole('button', { name: 'Confirmar reserva' }).click()
  await expect(page.getByTestId('booking-code')).toBeVisible()
  await second.getByRole('button', { name: 'Confirmar reserva' }).click()
  await expect(second.getByText('acaba de tomar la última Habitación Ceiba')).toBeVisible()
  await second.getByRole('link', { name: 'Ver otras habitaciones' }).click()
  await expect(second.getByText('Agotada en estas fechas')).toBeVisible()
})

test('a tampered total is replaced by the server price', async ({ page }) => {
  await page.goto(checkoutUrl(60, 1, 'brisa'))
  const total = await page.getByTestId('stay-total').innerText()
  await page.locator('input[name=total]').evaluate((input: HTMLInputElement) => {
    input.value = '1'
  })
  await fillGuest(page)
  await page.getByRole('button', { name: 'Confirmar reserva' }).click()
  await expect(page.getByText('El precio cambió')).toContainText(total)
  await page.getByRole('button', { name: 'Confirmar reserva' }).click()
  await expect(page.getByTestId('stay-total')).toHaveText(total)
  await expect(page.getByTestId('booking-code')).toBeVisible()
})

test('shows few units, sold-out rooms and alternatives', async ({ page }) => {
  await page.goto(stayUrl(9, 2))
  await expect(page.getByText('Queda 1')).toBeVisible()
  await expect(page.getByText('Agotada en estas fechas')).toBeVisible()

  await page.goto(stayUrl(41, 2))
  await expect(
    page.getByRole('heading', { name: 'No hay habitaciones libres en esas fechas' }),
  ).toBeVisible()
  await page.getByRole('heading', { name: 'Fechas cercanas' }).waitFor()
  await page.getByRole('main').getByRole('listitem').first().getByRole('link').click()
  await expect(page.getByRole('heading', { name: 'disponible' })).toBeVisible()
})

test('explains invalid searches and redirects an invalid checkout', async ({ page }) => {
  await page.goto('/es/booking?checkIn=2020-01-01&checkOut=2020-01-02')
  await expect(page.getByText('La fecha de entrada ya pasó')).toBeVisible()
  await page.goto('/es/booking?checkIn=%3Cscript%3E&checkOut=x&adults=99')
  await expect(page.getByText('Elige una fecha de entrada')).toBeVisible()
  await page.goto(
    stayUrl(60, 1).replace('adults=2', 'adults=4').replace('children=0', 'children=3'),
  )
  await expect(page.getByText('Ninguna habitación admite ese grupo')).toBeVisible()
  await page.goto(checkoutUrl(9, 2, 'horizonte'))
  await expect(page).toHaveURL(/\/es\/booking\?/)
  await expect(page.getByText('Agotada en estas fechas')).toBeVisible()
})

test('changing the language keeps the search', async ({ page }) => {
  await page.goto(stayUrl(60, 2))
  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL(new RegExp(`/en/booking\\?checkIn=${inDays(60)}`))
  await expect(page.getByRole('heading', { name: '4 rooms available' })).toBeVisible()
  await expect(page.getByRole('main').getByLabel('Check-in')).toHaveValue(inDays(60))
})

test('the room chosen on its page comes first in the results', async ({ page }) => {
  await page.goto('/es/rooms/manglar')
  const form = page.getByRole('form', { name: 'Buscar habitaciones' })
  await form.getByLabel('Entrada').fill(inDays(60))
  await form.getByRole('button').click()
  await expect(page.getByRole('link', { name: /^Elegir/ }).first()).toHaveText(
    'Elegir Suite Manglar',
  )
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('search and booking still work', async ({ page }) => {
    await page.goto('/es/booking')
    const main = page.getByRole('main')
    await main.getByLabel('Entrada').fill(inDays(60))
    await main.getByLabel('Salida').fill(inDays(61))
    await main.getByRole('button', { name: 'Buscar disponibilidad' }).click()
    await expect(page).toHaveURL(/checkIn=/)
    await page.goto(checkoutUrl(60, 1, 'brisa'))
    await fillGuest(page)
    await page.getByRole('button', { name: 'Confirmar reserva' }).click()
    await expect(page.getByTestId('booking-code')).toBeVisible()
  })
})
