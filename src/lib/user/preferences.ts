import { User, UserPreference } from '@/auth/types'

function findPref(preferences: UserPreference[] | undefined, key: string): UserPreference | undefined {
  if (!preferences || preferences.length === 0) return undefined
  return preferences.find((p) => p?.key === key)
}

// Generic getter with default
export function getPreference<T = unknown>(
  userOrPrefs: User | UserPreference[] | undefined,
  key: string,
  defaultValue?: T
): T | undefined {
  const prefs = Array.isArray(userOrPrefs) ? userOrPrefs : userOrPrefs?.preferences
  const hit = findPref(prefs, key)
  return (hit?.value as T) ?? defaultValue
}

export function getStringPreference(
  userOrPrefs: User | UserPreference[] | undefined,
  key: string,
  defaultValue?: string
): string | undefined {
  const v = getPreference<unknown>(userOrPrefs, key)
  return typeof v === 'string' ? v : defaultValue
}

export function getBooleanPreference(
  userOrPrefs: User | UserPreference[] | undefined,
  key: string,
  defaultValue?: boolean
): boolean | undefined {
  const v = getPreference<unknown>(userOrPrefs, key)
  return typeof v === 'boolean' ? v : defaultValue
}

export function getNumberPreference(
  userOrPrefs: User | UserPreference[] | undefined,
  key: string,
  defaultValue?: number
): number | undefined {
  const v = getPreference<unknown>(userOrPrefs, key)
  return typeof v === 'number' ? v : defaultValue
}

export function getObjectPreference<T = Record<string, unknown>>(
  userOrPrefs: User | UserPreference[] | undefined,
  key: string,
  defaultValue?: T
): T | undefined {
  const v = getPreference<unknown>(userOrPrefs, key)
  return v && typeof v === 'object' ? (v as T) : defaultValue
}

// Convenience: build a proxy so you can do userPrefs(user).chat_mode (read-only)
export function userPrefs(userOrPrefs: User | UserPreference[] | undefined): Record<string, unknown> {
  const prefs = Array.isArray(userOrPrefs) ? userOrPrefs : userOrPrefs?.preferences
  const backing: Record<string, unknown> = {}
  if (prefs) {
    for (const p of prefs) {
      if (p?.key) backing[p.key] = p.value
    }
  }
  return new Proxy(backing, {
    get(target, prop: string) {
      return target[prop]
    },
    has(target, prop: string) {
      return Object.prototype.hasOwnProperty.call(target, prop)
    },
  })
}
