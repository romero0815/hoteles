/** Shared class names of controls that appear across the site. */
const pill =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-center font-semibold transition-[translate,box-shadow,background-color,scale] duration-300 ease-(--ease-out-soft) active:scale-[0.97] disabled:opacity-60'

export const primaryButton = `${pill} bg-accent text-accent-ink shadow-[0_8px_24px_-8px_rgb(199_58_31/0.7)] hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-8px_rgb(199_58_31/0.8)]`

export const secondaryButton = `${pill} border-2 border-ink text-ink hover:bg-ink hover:text-white`

export const ghostButton = `${pill} border-2 border-white/70 text-white backdrop-blur hover:bg-white hover:text-ink`

export const textLink =
  'rounded font-semibold text-lagoon underline decoration-2 underline-offset-4 hover:no-underline'

export const fieldLabel = 'block text-sm font-semibold text-ink'

export const fieldControl =
  'mt-1 block min-h-12 w-full min-w-0 rounded-2xl border border-ink-muted bg-surface px-4 text-base text-ink transition-colors focus:border-ink aria-[invalid=true]:border-2 aria-[invalid=true]:border-danger'

/** Small glass badge laid over photos. */
export const glassBadge =
  'inline-flex items-center gap-1.5 rounded-full bg-night/70 px-3 py-1.5 text-sm font-semibold text-white backdrop-blur-md'
