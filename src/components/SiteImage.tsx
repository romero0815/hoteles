import Image from 'next/image'

import type { ImageAsset } from '@/domain/content'

type Props = {
  image: ImageAsset
  /** `sizes` attribute for responsive loading. */
  sizes: string
  className?: string
  /** The single Largest Contentful Paint image of the page. */
  lcp?: boolean
  /** Decorative images get an empty alt. */
  decorative?: boolean
}

export function SiteImage({ image, sizes, className, lcp, decorative }: Props) {
  return (
    <Image
      src={image.src}
      width={image.width}
      height={image.height}
      alt={decorative ? '' : image.alt}
      sizes={sizes}
      className={className}
      {...(lcp ? { preload: true } : {})}
    />
  )
}
