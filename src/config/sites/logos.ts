/**
 * Logo sources per site. Uses static imports so width/height come from the
 * image at build time (no pixelation, no hardcoded dimensions).
 *
 * Images are copied from config/sites/<site>/images/ to app/images/ by
 * scripts/copy-favicon.js before build/dev, so app/images/ has
 * logo_dark.png and logo_light.png for the active site.
 */

import logoDark from '@/app/images/logo_dark.png'
import logoLight from '@/app/images/logo_light.png'
import type { StaticImageData } from 'next/image'
import { siteId } from './index'
import type { SiteId } from './types'

const LOGO_MAP: Record<SiteId, { dark: StaticImageData; light: StaticImageData }> = {
  rallysite: { dark: logoDark, light: logoLight },
  bttb: { dark: logoDark, light: logoLight },
  local: { dark: logoDark, light: logoLight },
}

export const logoSources = LOGO_MAP[siteId]
