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

const getCurrentEnvironment = (): Environment => {
  // Default to development if not specified
  return (process.env.NEXT_PUBLIC_ENV as Environment) || 'development'
}

const configurations: Record<Environment, EnvironmentConfig> = {
  development: {
    api: {
      url: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001',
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
      url: process.env.NEXT_PUBLIC_API_URL || 'https://api-staging.bttb.ai',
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
      url: process.env.NEXT_PUBLIC_API_URL || 'https://api.bttb.ai',
      timeout: 10000,
      retries: 1,
    },
    features: {
      analytics: true,
      debug: false,
    },
    analytics: {
      measurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'G-JBHV90YTBK',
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
