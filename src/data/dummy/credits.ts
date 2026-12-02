import type { images } from './images'
import type { LocalizedText } from './types'

/**
 * Photos whose licence requires attribution (CC BY / CC BY-SA). They are shown
 * on the credits page. CC0 photos need none; their sources are in docs/images.md.
 */
export const photoCredits: {
  image: keyof typeof images
  place: LocalizedText
  author: string
  license: string
  licenseUrl: string
  source: string
}[] = [
  {
    image: 'hero-palomino',
    place: { es: 'Playa de Palomino, La Guajira', en: 'Palomino beach, La Guajira' },
    author: 'Fabian Antonio Hoyos Pulido (Fahoyos127)',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    source: 'https://commons.wikimedia.org/wiki/File:La_playa_palomino.jpg',
  },
  {
    image: 'hero-tayrona',
    place: { es: 'El Cabo, Parque Tayrona', en: 'El Cabo, Tayrona National Park' },
    author: 'Uhkabu',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    source: 'https://commons.wikimedia.org/wiki/File:El_Cabo_at_Tayrona_National_Park.JPG',
  },
  {
    image: 'hero-playa-blanca',
    place: { es: 'Playa Blanca, Barú (recortada)', en: 'Playa Blanca, Barú (cropped)' },
    author: 'David Shankbone',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    source: 'https://commons.wikimedia.org/wiki/File:012_Playa_Blanca_from_the_Boat.JPG',
  },
]
