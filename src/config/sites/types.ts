/**
 * Shared types for site-specific configuration.
 * Each site has its own file (e.g. rallysite.ts, bttb.ts) and is selected via NEXT_PUBLIC_SITE.
 */

export type SiteId = 'rallysite' | 'bttb' | 'local'

export type ThemePreference = 'light' | 'dark' | 'system'

export interface SocialLink {
  name: string
  href: string
  icon: 'facebook' | 'instagram' | 'x' | 'youtube' | 'tiktok' | 'linkedin'
}

export interface SiteMetadata {
  title: string
  description: string
}

export interface SiteApiDefaults {
  production: string
  staging: string
  development: string
  analyticsMeasurementId?: string
}

/**
 * Brand color palette as CSS custom properties.
 * Used by the catalyst button color="brand" and any UI that references --color-brand*.
 * Injected on <html> in root layout so the active site's palette is applied.
 */
export interface BrandPalette {
  '--color-brand': string
  '--color-brand-50'?: string
  '--color-brand-100'?: string
  '--color-brand-200'?: string
  '--color-brand-300'?: string
  '--color-brand-400'?: string
  '--color-brand-500'?: string
  '--color-brand-600'?: string
  '--color-brand-700'?: string
  '--color-brand-800'?: string
  '--color-brand-900'?: string
  '--color-brand-foreground'?: string
}

/** Icon keys for header menu items; mapped to Heroicons in Header.tsx */
export type HeaderMenuIconKey =
  | 'chevronRight'
  | 'users'
  | 'cursorArrowRays'
  | 'cog'
  | 'cog6Tooth'
  | 'arrowRightEndOnRectangle'
  | 'shieldCheck'
  | 'lightBulb'
  | 'chatBubbleBottomCenterText'
  | 'envelope'

export interface HeaderMenuDivider {
  type: 'divider'
}

export interface HeaderMenuLink {
  type?: 'link'
  id: string
  label: string
  href: string
  icon: HeaderMenuIconKey
  /** Show only when user has at least this role */
  requiredRole?: 'admin' | 'super-admin' | 'developer'
  /** Show only when feature is enabled (e.g. stock-agents uses canAccessStockAgents) */
  feature?: 'stock-agents'
}

export interface HeaderMenuSignOut {
  type: 'sign-out'
  id: 'sign-out'
  label: string
  icon: HeaderMenuIconKey
}

export type HeaderMenuItem = HeaderMenuDivider | HeaderMenuLink | HeaderMenuSignOut

export interface HeaderMenuConfig {
  items: HeaderMenuItem[]
}

/**
 * Configuration for the public (anonymous) agent experience.
 * When enabled, a CTA appears on the landing page and the `/try` route
 * lets unauthenticated visitors chat with a designated public agent.
 */
export interface PublicAgentConfig {
  enabled: boolean
  /** localStorage key prefix for guest trial UI preferences (unique per site/platform) */
  trialPreferencesStoragePrefix: string
  /**
   * Agent alias for the demo assistant. When set, agent settings show Guest session
   * without waiting for `GET /public/agent`.
   */
  demoAgentAlias?: string
  /**
   * @deprecated Trial agent comes from `GET /public/agent` on the API.
   */
  agentId?: string
  cta: {
    headline: string
    description: string
    buttonLabel: string
  }
}

export interface MetaPixelConfig {
  enabled: boolean
  pixelId?: string
}

export interface SiteConfig {
  siteId: SiteId
  name: string
  logoAlt: string
  /**
   * Default theme for new visitors (guests) who have not chosen one yet.
   * Applied via next-themes when no stored preference exists.
   */
  defaultTheme?: ThemePreference
  metadata: SiteMetadata
  /** Brand palette applied to the root; used by button color="brand" and other brand UI */
  brandPalette: BrandPalette
  footer: {
    copyright: string
    social: SocialLink[]
  }
  apiDefaults: SiteApiDefaults
  /** Optional: auth/CTA copy for landing and CallToAction component */
  auth?: {
    authenticatedTitle: string
    authenticatedDescription: string
    authenticatedCtaTitle: string
    nonAuthenticatedTitle: string
    nonAuthenticatedDescription: string
    nonAuthenticatedCtaTitle: string
  }
  /**
   * Path to redirect to after email verification (magic link).
   * Defaults to '/agents' when not set.
   */
  redirectPathAfterVerify?: string
  /**
   * Path to redirect to after completing the profile (name, etc.) on /complete-profile.
   * Defaults to '/agents' when not set.
   */
  redirectPathAfterCompleteProfile?: string
  /**
   * When user has no first/last name after verify, where to send them.
   * - path: single path for all (e.g. '/complete-profile' for rallysite/local)
   * - or object: survey_monkey users → completeProfilePath, others → surveyPath (bttb)
   */
  verifyNoNameRedirect?:
    | string
    | {
        completeProfilePath: string
        surveyPath: string
        surveyMonkeySource?: string
      }
  /**
   * When true, Stock Agents category and route are visible to normal users.
   * When false, only admin and above can see /agents/stock, the Stock breadcrumb, and the Stock card on /agents.
   * Defaults to true when not set.
   */
  stockAgentsVisibleToNormalUsers?: boolean
  /** Hamburger menu items; order and visibility differ per site */
  headerMenu: HeaderMenuConfig
  /** Public agent available to anonymous visitors via /try */
  publicAgent?: PublicAgentConfig
  /** Optional Meta Pixel settings for this site */
  metaPixel?: MetaPixelConfig
}
