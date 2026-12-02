import { existsSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { gallery } from '@/data/dummy/gallery'
import { images } from '@/data/dummy/images'
import { simulatedOccupancy } from '@/data/dummy/occupancy'
import { rooms } from '@/data/dummy/rooms'
import { services } from '@/data/dummy/services'
import { MAX_ADULTS, MAX_CHILDREN } from '@/domain/bookingRules'
import { locales } from '@/i18n/config'
import { en } from '@/i18n/dictionaries/en'
import { es } from '@/i18n/dictionaries/es'
import { getGallery, getHotel, getRoomBySlug, getRooms, getServices } from '@/lib/content'
import { parseEnv } from '@/lib/env'
import { fill, formatDate, formatDistance, formatMoney, plural } from '@/lib/format'
import { serializeJsonLd } from '@/lib/jsonLd'
import { sitemapEntries } from '@/lib/seo'

const leaves = (value: object, path = ''): [string, string][] =>
  Object.entries(value).flatMap(([key, item]) =>
    typeof item === 'string' ? [[`${path}${key}`, item]] : leaves(item, `${path}${key}.`),
  )

describe('dictionaries', () => {
  const placeholders = (text: string) => [...text.matchAll(/\{\w+\}/g)].map(([m]) => m).sort()

  it('have the same keys and placeholders, and no empty text', () => {
    const spanish = leaves(es)
    const english = new Map(leaves(en))
    expect([...english.keys()]).toEqual(spanish.map(([key]) => key))
    for (const [key, text] of spanish) {
      expect(text, key).not.toBe('')
      expect(placeholders(english.get(key) ?? ''), key).toEqual(placeholders(text))
    }
  })
})

describe('demo data', () => {
  it('has unique ids and slugs', () => {
    for (const list of [
      rooms.map((r) => r.id),
      rooms.map((r) => r.slug),
      services.map((s) => s.id),
    ]) {
      expect(new Set(list).size).toBe(list.length)
    }
    expect(new Set(gallery.map(({ image }) => image)).size).toBe(gallery.length)
  })

  it('has consistent rooms with whole prices', () => {
    for (const room of rooms) {
      expect(room.maxAdults).toBeLessThanOrEqual(MAX_ADULTS)
      expect(room.maxChildren).toBeLessThanOrEqual(MAX_CHILDREN)
      expect(room.maxGuests).toBeLessThanOrEqual(room.maxAdults + room.maxChildren)
      expect(room.images.length).toBeGreaterThan(0)
      for (const price of [
        room.rates.base,
        room.rates.weekend,
        ...room.rates.seasons.map((s) => s.price),
      ]) {
        expect(Number.isInteger(price)).toBe(true)
      }
    }
  })

  it('only blocks existing rooms, within their units', () => {
    for (const entry of simulatedOccupancy('2027-01-01')) {
      const room = rooms.find(({ id }) => id === entry.roomTypeId)
      expect(entry.units).toBeLessThanOrEqual(room?.totalUnits ?? 0)
    }
  })

  it('has every image file', () => {
    for (const { src } of Object.values(images)) expect(existsSync(`public${src}`), src).toBe(true)
  })
})

describe('content', () => {
  it.each(locales)('resolves every text in %s', async (locale) => {
    const content = await Promise.all([
      getHotel(locale),
      getRooms(locale),
      getServices(locale),
      getGallery(locale),
    ])
    // A text left unresolved would still be an object with an `es` key.
    expect(JSON.stringify(content)).not.toContain('"es":')
  })

  it('finds rooms by slug', async () => {
    expect((await getRoomBySlug('en', 'brisa'))?.name).toBe('Brisa Room')
    expect(await getRoomBySlug('es', 'nope')).toBeNull()
  })
})

describe('format', () => {
  const plain = (text: string) => text.replace(/\s/g, ' ')

  it('formats money without decimals', () => {
    expect(plain(formatMoney(1_180_000, 'es'))).toBe('$ 1.180.000')
    expect(plain(formatMoney(1_180_000, 'en'))).toBe('COP 1,180,000')
  })

  it('formats dates without moving the day', () => {
    expect(formatDate('2026-12-01', 'es')).toContain('1')
    expect(formatDate('2026-12-01', 'es')).toContain('2026')
    expect(formatDate('2026-12-01', 'en')).toBe('Tue, 1 Dec 2026')
  })

  it('formats distances, templates and plurals', () => {
    expect(plain(formatDistance(40, 'es'))).toBe('40 m')
    expect(plain(formatDistance(1200, 'es'))).toBe('1,2 km')
    expect(fill('{a} y {b}', { a: 1 })).toBe('1 y {b}')
    expect(plural(1, 'una', '{count}')).toBe('una')
    expect(plural(3, 'una', '{count} más')).toBe('3 más')
  })
})

describe('seo and env', () => {
  it('lists every page and room in both languages', () => {
    const entries = sitemapEntries('https://example.com', ['brisa'])
    expect(entries.map(({ url }) => url)).toContain('https://example.com/en/rooms/brisa')
    expect(entries).toHaveLength(14)
  })

  it('escapes JSON-LD', () => {
    expect(serializeJsonLd({ a: '</script>' })).not.toContain('<')
  })

  it('validates the environment', () => {
    expect(parseEnv({ NEXT_PUBLIC_SERVER_URL: 'https://a.co/' }).serverUrl).toBe('https://a.co')
    expect(() => parseEnv({})).toThrow('required')
    expect(() => parseEnv({ NEXT_PUBLIC_SERVER_URL: 'ftp://a.co' })).toThrow('http')
  })
})
