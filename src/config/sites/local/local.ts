import type { SiteConfig } from '../types'

/**
 * Local dev site for testing different scenarios.
 * Use NEXT_PUBLIC_SITE=local to run as this site.
 * Violet brand so it's visually distinct from rallysite (blue) and bttb (amber).
 */
export const local: SiteConfig = {
  siteId: 'local',
  name: 'Local (Dev)',
  logoAlt: 'Local dev logo',
  metadata: {
    title: 'Local - AI Agents (Dev)',
    description: 'Local development - test rallysite vs bttb scenarios',
  },
  brandPalette: {
    '--color-brand': '#7c3aed',
    '--color-brand-50': '#f5f3ff',
    '--color-brand-100': '#ede9fe',
    '--color-brand-200': '#ddd6fe',
    '--color-brand-300': '#c4b5fd',
    '--color-brand-400': '#a78bfa',
    '--color-brand-500': '#8b5cf6',
    '--color-brand-600': '#7c3aed',
    '--color-brand-700': '#6d28d9',
    '--color-brand-800': '#5b21b6',
    '--color-brand-900': '#4c1d95',
    '--color-brand-foreground': '#ffffff',
  },
  footer: {
    copyright: `© ${new Date().getFullYear()} Local Dev. All rights reserved.`,
    social: [
      { name: 'Facebook', href: '#', icon: 'facebook' },
      { name: 'Instagram', href: '#', icon: 'instagram' },
      { name: 'X', href: '#', icon: 'x' },
      { name: 'YouTube', href: '#', icon: 'youtube' },
    ],
  },
  apiDefaults: {
    production: 'http://localhost:8001',
    staging: 'http://localhost:8001',
    development: 'http://localhost:8001',
    analyticsMeasurementId: '',
  },
  metaPixel: {
    enabled: false,
  },
  auth: {
    authenticatedTitle: 'Welcome back!',
    authenticatedDescription: "You're already signed in. Continue to your personalized AI experience.",
    authenticatedCtaTitle: 'Go to agents',
    nonAuthenticatedTitle: 'Get started',
    nonAuthenticatedDescription: 'Enter your email to receive a magic sign-in link.',
    nonAuthenticatedCtaTitle: 'Send magic link',
  },
  redirectPathAfterVerify: '/agents',
  redirectPathAfterCompleteProfile: '/agents',
  verifyNoNameRedirect: '/complete-profile',
  stockAgentsVisibleToNormalUsers: true,
  headerMenu: {
    items: [
      {
        id: 'stock-agents',
        label: 'Stock Agents',
        href: '/agents/stock',
        icon: 'chevronRight',
        feature: 'stock-agents',
      },
      { id: 'your-agents', label: 'Your Agents', href: '/agents/yours', icon: 'chevronRight' },
      { id: 'marketplace', label: 'Agent Marketplace', href: '/agents/marketplace', icon: 'chevronRight' },
      { type: 'divider' },
      { id: 'my-profile', label: 'My profile', href: '/my-profile', icon: 'users' },
      { id: 'settings', label: 'Preferences', href: '/settings', icon: 'cursorArrowRays' },
      { type: 'divider' },
      {
        id: 'platform-model',
        label: 'Platform Model Settings',
        href: '/platform-agent-model',
        icon: 'cog',
        requiredRole: 'super-admin',
      },
      { id: 'admin-emails', label: 'Emails', href: '/admin/emails', icon: 'envelope', requiredRole: 'super-admin' },
      { type: 'divider' },
      { type: 'sign-out', id: 'sign-out', label: 'Sign out', icon: 'arrowRightEndOnRectangle' },
    ],
  },
}
