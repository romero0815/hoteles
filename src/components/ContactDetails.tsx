import type { Hotel } from '@/domain/content'
import type { Dictionary } from '@/i18n/dictionaries'
import { addressLines, phoneHref, whatsappHref } from '@/lib/links'

type Props = { hotel: Hotel; dictionary: Dictionary; inverted?: boolean }

/** Address, phone, email and social links; the footer (inverted) adds WhatsApp. */
export function ContactDetails({ hotel, dictionary, inverted }: Props) {
  const { contact, location, social } = hotel
  const whatsapp = whatsappHref(contact.whatsappNumber, contact.whatsappMessage)
  const term = inverted ? 'text-sm text-foam' : 'text-sm text-ink-muted'
  const link = `inline-flex min-h-8 items-center rounded underline underline-offset-4 hover:no-underline ${inverted ? 'text-white focus-visible:outline-white' : 'text-lagoon'}`
  return (
    <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
      <div>
        <dt className={term}>{dictionary.contact.address}</dt>
        <dd>
          {addressLines(location).map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </dd>
      </div>
      <div>
        <dt className={term}>{dictionary.contact.phone}</dt>
        <dd>
          <a href={phoneHref(contact.phone) ?? undefined} className={link}>
            {contact.phone}
          </a>
          <br />
          {inverted && whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${link} mt-1`}>
              {dictionary.contact.whatsapp}
            </a>
          ) : null}
        </dd>
      </div>
      <div>
        <dt className={term}>{dictionary.contact.email}</dt>
        <dd>
          <a href={`mailto:${contact.email}`} className={`${link} break-all`}>
            {contact.email}
          </a>
        </dd>
      </div>
      <div>
        <dt className={term}>{dictionary.contact.social}</dt>
        <dd className="flex flex-wrap gap-x-4">
          {social.map(({ name, url }) => (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer" className={link}>
              {name}
            </a>
          ))}
        </dd>
      </div>
    </dl>
  )
}
