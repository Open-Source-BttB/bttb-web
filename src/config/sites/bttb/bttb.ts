import type { SiteConfig } from '../types'

/** Amber/orange palette aligned with bttb landing gradient (e.g. #ffaa2a) */
export const bttb: SiteConfig = {
  siteId: 'bttb',
  name: 'bttb.ai',
  logoAlt: 'bttb.ai logo',
  defaultTheme: 'system',
  metadata: {
    title: 'bttb.ai - Spiritual Workouts',
    description: 'Daily spiritual workouts and mindfulness exercises',
  },
  brandPalette: {
    '--color-brand': '#d25e2a',
    '--color-brand-50': '#fff3eb',
    '--color-brand-100': '#ffe3d3',
    '--color-brand-200': '#ffc4a3',
    '--color-brand-300': '#ffa06f',
    '--color-brand-400': '#f27945',
    '--color-brand-500': '#d25e2a',
    '--color-brand-600': '#b54720',
    '--color-brand-700': '#8f351a',
    '--color-brand-800': '#6c2a17',
    '--color-brand-900': '#572515',
    '--color-brand-foreground': '#ffffff',
  },
  footer: {
    copyright: `© ${new Date().getFullYear()} bttb.ai. All rights reserved.`,
    social: [
      { name: 'Facebook', href: 'https://www.facebook.com/backtothebible', icon: 'facebook' },
      {
        name: 'Instagram',
        href: 'https://www.instagram.com/backtothebible_us/',
        icon: 'instagram',
      },
      { name: 'X', href: 'https://x.com/BacktotheBible', icon: 'x' },
      {
        name: 'YouTube',
        href: 'https://www.youtube.com/@BacktotheBible_us',
        icon: 'youtube',
      },
      { name: 'TikTok', href: 'https://www.tiktok.com/@backtothebible_us', icon: 'tiktok' },
      {
        name: 'LinkedIn',
        href: 'https://www.linkedin.com/company/back-to-the-bible/',
        icon: 'linkedin',
      },
    ],
  },
  apiDefaults: {
    production: 'https://api.bttb.ai',
    staging: 'https://api-staging.bttb.ai',
    development: 'http://localhost:8001',
    analyticsMeasurementId: 'G-JBHV90YTBK',
  },
  metaPixel: {
    enabled: true,
    pixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || '1917950226276747',
  },
  auth: {
    authenticatedTitle: 'Ready for Your Daily Workout?',
    authenticatedDescription: "Continue your spiritual journey with today's guided session.",
    authenticatedCtaTitle: 'Start Daily Workout',
    nonAuthenticatedTitle: 'Join Our Spiritual Community',
    nonAuthenticatedDescription:
      'Enter your email to receive a magic sign-in link and access personalized workouts, track your progress, and connect with like-minded individuals on their spiritual journey.',
    nonAuthenticatedCtaTitle: 'Send Magic Link',
  },
  redirectPathAfterVerify: '/workout',
  redirectPathAfterCompleteProfile: '/workout',
  verifyNoNameRedirect: {
    completeProfilePath: '/complete-profile',
    surveyPath: '/survey?alias=spiritual-checkup',
    surveyMonkeySource: 'survey_monkey',
  },
  stockAgentsVisibleToNormalUsers: true,
  publicAgent: {
    enabled: true,
    trialPreferencesStoragePrefix: 'bttb_public_trial_pref_',
    cta: {
      headline: 'Try our AI spiritual coach — no sign-up needed',
      description:
        'Experience a guided spiritual conversation right now. Ask questions, explore Scripture, and see how daily workouts can strengthen your faith.',
      buttonLabel: 'Start a free conversation',
    },
  },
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
      { id: 'survey', label: 'Survey', href: '/survey/review?alias=spiritual-checkup', icon: 'shieldCheck' },
      { id: 'workout', label: 'Workout', href: '/workout', icon: 'lightBulb' },
      {
        id: 'your-history',
        label: 'Your History',
        href: '/conversations?agent_alias=librarian',
        icon: 'chatBubbleBottomCenterText',
      },
      { id: 'admin', label: 'Admin Settings', href: '/admin', icon: 'cog6Tooth', requiredRole: 'admin' },
      {
        id: 'platform-model',
        label: 'Platform Model Settings',
        href: '/platform-agent-model',
        icon: 'cog',
        requiredRole: 'super-admin',
      },
      { type: 'divider' },
      { type: 'sign-out', id: 'sign-out', label: 'Sign out', icon: 'arrowRightEndOnRectangle' },
    ],
  },
}
