import type { Dictionary } from '@/i18n/dictionaries'

type Props = { hotelName: string; labels: Dictionary['location'] }

/** Illustrated map: no external map service in this phase (H-09). */
export function AreaMap({ hotelName, labels }: Props) {
  return (
    <figure>
      <svg
        viewBox="0 0 800 460"
        role="img"
        aria-label={labels.map}
        className="h-auto w-full rounded-[2rem] bg-surface-muted"
        fontFamily="inherit"
      >
        <rect width="800" height="460" fill="#d5e8d4" />
        <path
          d="M0 0h800v128c-70 22-130-8-210 14s-150 34-240 10-170 16-240 2-80-6-110-4Z"
          fill="#fbe9c0"
        />
        <path
          d="M0 0h800v104c-70 22-130-8-210 14s-150 34-240 10-170 16-240 2-80-6-110-4Z"
          fill="#7cc7cf"
        />
        <path
          d="M640 110c-20 60 40 90 10 150s30 110 0 200"
          fill="none"
          stroke="#7cc7cf"
          strokeWidth="16"
        />
        <path
          d="M0 372c180-34 320 22 480-6s220 4 320-16"
          fill="none"
          stroke="#ffffff"
          strokeWidth="18"
        />
        <path
          d="M0 372c180-34 320 22 480-6s220 4 320-16"
          fill="none"
          stroke="#46606f"
          strokeWidth="2"
          strokeDasharray="14 10"
        />
        <path d="M300 364C290 300 330 250 318 176" fill="none" stroke="#ffffff" strokeWidth="9" />
        <g fill="#8fb8a0">
          <circle cx="90" cy="250" r="26" />
          <circle cx="130" cy="275" r="18" />
          <circle cx="520" cy="230" r="24" />
          <circle cx="556" cy="256" r="16" />
          <circle cx="720" cy="270" r="26" />
          <circle cx="420" cy="290" r="18" />
        </g>
        <g fill="#ffffff" stroke="#46606f" strokeWidth="2">
          <rect x="196" y="392" width="30" height="24" />
          <rect x="234" y="400" width="24" height="20" />
          <rect x="160" y="404" width="26" height="20" />
        </g>
        <g fill="#0b2a3f" fontSize="20">
          <text x="60" y="56" fontSize="24">
            {labels.mapSea}
          </text>
          <text x="676" y="210">
            {labels.mapRiver}
          </text>
          <text x="160" y="448">
            {labels.mapTown}
          </text>
          <text x="430" y="406">
            {labels.mapRoad}
          </text>
        </g>
        <g className="loops">
          <g className="animate-pin">
            <path
              d="M318 178c-26-34-34-48-34-66a34 34 0 0 1 68 0c0 18-8 32-34 66Z"
              fill="#c73a1f"
            />
            <circle cx="318" cy="112" r="13" fill="#ffffff" />
          </g>
        </g>
        <text x="364" y="122" fontSize="24" fontWeight="700" fill="#0b2a3f">
          {hotelName}
        </text>
      </svg>
      <figcaption className="mt-2 text-sm text-ink-muted">{labels.mapNotice}</figcaption>
    </figure>
  )
}
