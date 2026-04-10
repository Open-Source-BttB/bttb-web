import type { SiteConfig } from '../types'

export const rallysite: SiteConfig = {
  siteId: 'rallysite',
  name: 'RALLYSITE.ai',
  logoAlt: 'RALLYSITE.ai logo',
  metadata: {
    title: 'RS.ai - AI Agents',
    description: 'AI Agents for your business',
  },
  brandPalette: {
    '--color-brand': '#2563eb',
    '--color-brand-50': '#eff6ff',
    '--color-brand-100': '#dbeafe',
    '--color-brand-200': '#bfdbfe',
    '--color-brand-300': '#93c5fd',
    '--color-brand-400': '#60a5fa',
    '--color-brand-500': '#3b82f6',
    '--color-brand-600': '#2563eb',
    '--color-brand-700': '#1d4ed8',
    '--color-brand-800': '#1e40af',
    '--color-brand-900': '#1e3a8a',
    '--color-brand-foreground': '#ffffff',
  },
  footer: {
    copyright: `© ${new Date().getFullYear()} RALLYSITE.ai. All rights reserved.`,
    social: [
      { name: 'Facebook', href: '#', icon: 'facebook' },
      { name: 'Instagram', href: '#', icon: 'instagram' },
      { name: 'X', href: '#', icon: 'x' },
      { name: 'YouTube', href: '#', icon: 'youtube' },
    ],
  },
  apiDefaults: {
    production: 'https://apiv2.rallysite.ai',
    staging: 'https://api-staging.rallysite.ai',
    development: 'http://localhost:8001',
    analyticsMeasurementId: '',
  },
  auth: {
    authenticatedTitle: 'Welcome back!',
    authenticatedDescription:
      "You're already signed in. Continue to your personalized AI experience.",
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
      { id: 'stock-agents', label: 'Stock Agents', href: '/agents/stock', icon: 'chevronRight', feature: 'stock-agents' },
      { id: 'your-agents', label: 'Your Agents', href: '/agents/yours', icon: 'chevronRight' },
      { id: 'marketplace', label: 'Agent Marketplace', href: '/agents/marketplace', icon: 'chevronRight' },
      { type: 'divider' },
      { id: 'my-profile', label: 'My profile', href: '/my-profile', icon: 'users' },
      { id: 'settings', label: 'Preferences', href: '/settings', icon: 'cursorArrowRays' },
      { type: 'divider' },
      { id: 'platform-model', label: 'Platform Model Settings', href: '/platform-agent-model', icon: 'cog', requiredRole: 'super-admin' },
      { id: 'admin-emails', label: 'Emails(UI)', href: '/admin/emails', icon: 'envelope', requiredRole: 'super-admin' },
      { type: 'divider' },
      { type: 'sign-out', id: 'sign-out', label: 'Sign out', icon: 'arrowRightEndOnRectangle' },
    ],
  },
}
