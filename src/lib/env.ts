export type Env = { serverUrl: string }

type EnvSource = Record<string, string | undefined>

/** Fails fast with the name of the variable, never with its value. */
export function parseEnv(source: EnvSource): Env {
  const raw = source.NEXT_PUBLIC_SERVER_URL?.trim()
  if (!raw) throw new Error('NEXT_PUBLIC_SERVER_URL is required')
  if (!URL.canParse(raw) || !['http:', 'https:'].includes(new URL(raw).protocol)) {
    throw new Error('NEXT_PUBLIC_SERVER_URL must be an absolute http(s) URL')
  }
  return { serverUrl: raw.replace(/\/+$/, '') }
}

let cachedEnv: Env | undefined

/** Validated environment of the current process (memoized). */
export function getEnv(): Env {
  cachedEnv ??= parseEnv(process.env)
  return cachedEnv
}
