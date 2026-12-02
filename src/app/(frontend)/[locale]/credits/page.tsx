import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'

import { PageHeader } from '@/components/PageHeader'
import { SiteImage } from '@/components/SiteImage'
import { textLink } from '@/components/ui/styles'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getHotel, getPhotoCredits } from '@/lib/content'
import { fill } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { credits } = getDictionary(locale)
  const hotel = await getHotel(locale)
  return pageMetadata({
    locale,
    path: 'credits',
    title: credits.title,
    description: fill(credits.metaDescription, { name: hotel.name }),
    siteName: hotel.name,
    image: hotel.hero.image,
  })
}

/** Attribution required by the Creative Commons licences of some photos. */
export default async function CreditsPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const { credits: labels } = getDictionary(locale)
  const credits = await getPhotoCredits(locale)
  return (
    <>
      <PageHeader title={labels.title} intro={labels.intro} />
      <ul className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-3">
        {credits.map((credit, i) => (
          <li key={credit.source} data-reveal="" style={{ '--i': i } as CSSProperties}>
            <SiteImage
              image={credit.image}
              sizes="(min-width: 768px) 33vw, 100vw"
              className="aspect-[4/3] w-full rounded-3xl object-cover"
            />
            <h2 className="mt-4 text-2xl">{credit.place}</h2>
            <dl className="mt-2 space-y-1">
              <div>
                <dt className="inline text-ink-muted">{labels.author}: </dt>
                <dd className="inline">{credit.author}</dd>
              </div>
              <div>
                <dt className="inline text-ink-muted">{labels.license}: </dt>
                <dd className="inline">
                  <a
                    href={credit.licenseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={textLink}
                  >
                    {credit.license}
                  </a>
                </dd>
              </div>
            </dl>
            <p className="mt-2">
              <a
                href={credit.source}
                target="_blank"
                rel="noopener noreferrer"
                className={textLink}
              >
                {labels.source}
              </a>
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}
