/**
 * Site configuration entry point.
 * Set NEXT_PUBLIC_SITE=rallysite | bttb | local to switch sites.
 * Each site lives in its own folder: bttb/bttb.ts, rs/rs.ts, local/local.ts
 * (with favicon.ico and images/ in each).
 */

import { bttb } from './bttb/bttb'
import { local } from './local/local'
import { rallysite } from './rs/rs'
import type { SiteConfig, SiteId } from './types'

/** All site ids – single source of truth for validation and iteration */
export const SITE_IDS: SiteId[] = ['rallysite', 'bttb', 'local']

const siteConfigs: Record<SiteId, SiteConfig> = { rallysite, bttb, local }

const envSite = typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_SITE : undefined
export const siteId: SiteId = SITE_IDS.includes(envSite as SiteId) ? (envSite as SiteId) : 'rallysite'

export const site = siteConfigs[siteId]
