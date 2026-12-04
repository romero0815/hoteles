import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { RevealObserver } from '@/components/motion/RevealObserver'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { StickyBookBar } from '@/components/StickyBookBar'
import { WhatsAppButton } from '@/components/WhatsAppButton'
import { lowestPrice } from '@/domain/pricing'
import { isLocale, locales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getHotel, getRooms } from '@/lib/content'
import { getEnv } from '@/lib/env'
import { fontVariables } from '@/lib/fonts'
import { fill, formatMoney } from '@/lib/format'
import { localizedPath } from '@/lib/localePath'

import '@/styles/globals.css'

type Props = { children: ReactNode; params: Promise<{ locale: string }> }

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { name } = await getHotel(locale)
  return {
    metadataBase: new URL(getEnv().serverUrl),
    title: { template: `%s | ${name}`, default: name },
    applicationName: name,
  }
}

/** Reveal animations only hide content once this script has proved JavaScript runs. */
const MARK_JS = "document.documentElement.classList.add('js')"

export default async function RootLayout({ children, params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dictionary = getDictionary(locale)
  const [hotel, rooms] = await Promise.all([getHotel(locale), getRooms(locale)])
  const cheapest = Math.min(...rooms.map((room) => lowestPrice(room.rates)))

  return (
    <html lang={locale} className={fontVariables} suppressHydrationWarning>
      <head>
        <template dangerouslySetInnerHTML={{ __html: MARK_JS }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-surface font-sans text-ink antialiased">
        <a
          href="#content"
          className="sr-only rounded-full bg-accent px-4 py-2 text-accent-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-40"
        >
          {dictionary.site.skipToContent}
        </a>
        <SiteHeader locale={locale} dictionary={dictionary} name={hotel.name} />
        <main id="content" className="flex-1">
          {children}
        </main>
        <SiteFooter locale={locale} dictionary={dictionary} hotel={hotel} />
        <WhatsAppButton
          number={hotel.contact.whatsappNumber}
          message={hotel.contact.whatsappMessage}
          label={dictionary.contact.whatsapp}
        />
        <StickyBookBar
          text={fill(dictionary.home.sticky, { price: formatMoney(cheapest, locale) })}
          action={{ href: localizedPath(locale, 'booking'), label: dictionary.nav.book }}
        />
        <RevealObserver />
      </body>
    </html>
  )
}
