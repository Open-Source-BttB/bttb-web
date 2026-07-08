type Environment = 'development' | 'staging' | 'production'

interface EnvironmentConfig {
  api: {
    url: string
    timeout: number
    retries: number
  }
  features: {
    analytics: boolean
    debug: boolean
  }
  analytics?: {
    measurementId: string
  }
}

interface EnvironmentMeta {
  pattern: RegExp
  label: string
  color: string
}

import { site } from '@/config/sites'

const ENV_ALIASES: Record<string, Environment> = {
  prod: 'production',
  dev: 'development',
  stage: 'staging',
  staging: 'staging',
  production: 'production',
  development: 'development',
}

const getCurrentEnvironment = (): Environment => {
  const raw = process.env.NEXT_PUBLIC_ENV
  return (raw && ENV_ALIASES[raw]) || 'development'
}

const configurations: Record<Environment, EnvironmentConfig> = {
  development: {
    api: {
      url: process.env.NEXT_PUBLIC_API_URL || site.apiDefaults.development,
      timeout: 30000,
      retries: 3,
    },
    features: {
      analytics: false,
      debug: true,
    },
  },
  staging: {
    api: {
      url: process.env.NEXT_PUBLIC_API_URL || site.apiDefaults.staging,
      timeout: 20000,
      retries: 2,
    },
    features: {
      analytics: false,
      debug: true,
    },
  },
  production: {
    api: {
      url: process.env.NEXT_PUBLIC_API_URL || site.apiDefaults.production,
      timeout: 10000,
      retries: 1,
    },
    features: {
      analytics: true,
      debug: false,
    },
    analytics: {
      measurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || site.apiDefaults.analyticsMeasurementId || '',
    },
  },
}

const metaConfigurations: Record<Environment, EnvironmentMeta> = {
  development: {
    pattern: /(localhost|127\.0\.0\.1)/,
    label: 'Local Development',
    color: 'bg-amber-500',
  },
  staging: {
    pattern: /staging\.rallysite\.ai/,
    label: 'Staging Environment',
    color: 'bg-purple-500',
  },
  production: {
    pattern: /^(?!.*?(localhost|staging)).*rallysite\.ai$/,
    label: 'Production',
    color: 'bg-emerald-500',
  },
}

export const config = configurations[getCurrentEnvironment()]
export const environmentMeta = metaConfigurations[getCurrentEnvironment()]
