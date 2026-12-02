type Props = { label: string; items: string[] }

/** Endless strip of experiences. The copy that closes the loop is hidden from assistive tech. */
export function Marquee({ label, items }: Props) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-4 pr-4">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-4">
          <span className="display text-3xl whitespace-nowrap text-night sm:text-5xl">{item}</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 text-night/70">
            <path
              fill="currentColor"
              d="M12 2l1.8 6.4L20 10l-6.2 1.6L12 18l-1.8-6.4L4 10l6.2-1.6z"
            />
          </svg>
        </li>
      ))}
    </ul>
  )
  return (
    <section aria-label={label} className="loops overflow-hidden bg-mango py-6 sm:py-8">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </section>
  )
}
