import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  /* config options here */
  eslint: {
    dirs: ['src'], // Only run ESLint on the 'src' directory during production builds
    ignoreDuringBuilds: false, // Don't ignore during production builds
  },
}

export default nextConfig
