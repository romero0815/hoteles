import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Gallery } from '@/components/Gallery'
import { PageHeader } from '@/components/PageHeader'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getGallery, getHotel } from '@/lib/content'
import { fill } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { gallery } = getDictionary(locale)
  const hotel = await getHotel(locale)
  return pageMetadata({
    locale,
    path: 'gallery',
    title: gallery.title,
    description: fill(gallery.metaDescription, { name: hotel.name }),
    siteName: hotel.name,
    image: hotel.hero.image,
  })
}

export default async function GalleryPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const { gallery: labels } = getDictionary(locale)
  const images = await getGallery(locale)
  return (
    <>
      <PageHeader title={labels.title} image={images[0]} />
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Gallery
          images={images}
          labels={labels}
          filterable
          className="grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[16rem] md:grid-cols-3"
          sizes="(min-width: 768px) 33vw, 50vw"
        />
      </div>
    </>
  )
}
