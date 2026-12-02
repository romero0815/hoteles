import type { CSSProperties } from 'react'

type Props = { title: string; items: { id: string; question: string; answer: string }[] }

/** Native disclosure list: works without JavaScript and opens with a smooth height change. */
export function Faq({ title, items }: Props) {
  return (
    <section aria-labelledby="faq-title" className="bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:py-28 lg:grid-cols-[4fr_7fr]">
        <h2 id="faq-title" data-reveal="" className="text-4xl sm:text-6xl">
          {title}
        </h2>
        <div className="divide-y divide-line border-y border-line">
          {items.map((item, i) => (
            <details
              key={item.id}
              data-reveal=""
              style={{ '--i': i } as CSSProperties}
              className="faq group"
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 rounded py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {item.question}
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-coral-soft text-2xl text-accent transition-transform duration-500 ease-(--ease-spring) group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="max-w-prose pb-6 text-lg text-ink-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
