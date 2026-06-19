export const LEGACY_SYSTEM_EMAIL_PREFIX = '_system:legacy'

export function isLegacySystemEmail(name: string): boolean {
  return name.startsWith(LEGACY_SYSTEM_EMAIL_PREFIX)
}

/** Strip the `_system:legacy` prefix for display in admin UI. */
export function getLegacySystemEmailDisplayName(name: string): string {
  if (!isLegacySystemEmail(name)) return name

  return name.slice(LEGACY_SYSTEM_EMAIL_PREFIX.length).replace(/^[-:\s]+/, '')
}

export function partitionEmailsByLegacy<T extends { name: string }>(items: T[]): {
  regular: T[]
  legacy: T[]
} {
  const regular: T[] = []
  const legacy: T[] = []

  for (const item of items) {
    if (isLegacySystemEmail(item.name)) {
      legacy.push(item)
    } else {
      regular.push(item)
    }
  }

  return { regular, legacy }
}
