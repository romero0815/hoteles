import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'

import { ExperienceCard } from '@/components/ExperienceCard'
import { PageHeader } from '@/components/PageHeader'
import { Section } from '@/components/sections/Section'
import { SiteImage } from '@/components/SiteImage'
import type { Service } from '@/domain/content'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getHotel, getServices } from '@/lib/content'
import { fill, formatMoney } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { experiences } = getDictionary(locale)
  const hotel = await getHotel(locale)
  return pageMetadata({
    locale,
    path: 'experiences',
    title: experiences.title,
    description: fill(experiences.metaDescription, { name: hotel.name }),
    siteName: hotel.name,
    image: hotel.hero.image,
  })
}

export default async function ExperiencesPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const { experiences: labels } = getDictionary(locale)
  const services = await getServices(locale)
  const priceText = (price: Service['price']) =>
    price === 'included'
      ? labels.included
      : price === 'onSite'
        ? labels.onSite
        : `${formatMoney(price, locale)} ${labels.perPerson}`
  const activities = services.filter(({ kind }) => kind === 'experience')
  const onSite = services.filter(({ kind }) => kind === 'service')

  return (
    <>
      <PageHeader
        title={labels.title}
        intro={labels.intro}
        image={activities[1]?.image ?? undefined}
      />
      <Section id="activities" title={labels.activities}>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {activities.map((service, index) => (
            <li key={service.id} className={index % 2 ? 'lg:translate-y-12' : undefined}>
              <ExperienceCard
                service={service}
                index={index}
                sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw"
                detail={[service.schedule, priceText(service.price)].filter(Boolean).join(' · ')}
              />
            </li>
          ))}
        </ul>
      </Section>
      <Section id="services" title={labels.services} tone="muted">
        <ul className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
          {onSite.map((service, index) => (
            <li
              key={service.id}
              data-reveal=""
              style={{ '--i': index } as CSSProperties}
              className="grid gap-5 sm:grid-cols-[13rem_1fr] sm:items-center"
            >
              {service.image ? (
                <SiteImage
                  image={service.image}
                  sizes="(min-width: 640px) 208px, 100vw"
                  className="aspect-[3/2] w-full rounded-3xl object-cover sm:aspect-square"
                />
              ) : null}
              <div>
                <h3 className="display text-3xl">{service.name}</h3>
                <p className="mt-2 text-lg">{service.description}</p>
                {service.schedule ? (
                  <p className="mt-3 text-ink-muted">{service.schedule}</p>
                ) : null}
                <p className="mt-3 inline-flex rounded-full bg-mango px-3 py-1 text-sm font-semibold text-night">
                  {priceText(service.price)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
