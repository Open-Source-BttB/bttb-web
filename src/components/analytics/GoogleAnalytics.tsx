'use client'

import { config } from '@/config/environment'
import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect } from 'react'

interface GoogleAnalyticsProps {
  measurementId: string
}

function GoogleAnalyticsInner({ measurementId }: GoogleAnalyticsProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    // Only load Google Analytics if enabled in environment config
    if (!config.features.analytics) {
      return
    }

    // Load Google Analytics script
    const script = document.createElement('script')
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
    script.async = true
    document.head.appendChild(script)

    // Initialize Google Analytics
    window.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments)
    }

    window.gtag('js', new Date())
    window.gtag('config', measurementId, {
      page_path: pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : ''),
    })

    return () => {
      // Cleanup script on unmount
      const existingScript = document.querySelector(`script[src*="${measurementId}"]`)
      if (existingScript) {
        document.head.removeChild(existingScript)
      }
    }
  }, [measurementId, pathname, searchParams])

  // Track page views when pathname changes
  useEffect(() => {
    if (!config.features.analytics || !window.gtag) {
      return
    }

    window.gtag('config', measurementId, {
      page_path: pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : ''),
    })
  }, [pathname, searchParams, measurementId])

  // Don't render anything
  return null
}

function GoogleAnalytics({ measurementId }: GoogleAnalyticsProps) {
  return (
    <Suspense fallback={null}>
      <GoogleAnalyticsInner measurementId={measurementId} />
    </Suspense>
  )
}

// Declare gtag function globally
declare global {
  interface Window {
    gtag: (...args: any[]) => void
    dataLayer: any[]
  }
}

export default GoogleAnalytics
