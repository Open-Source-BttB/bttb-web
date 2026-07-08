'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef } from 'react'

interface GoogleAnalyticsTrackerProps {
  measurementId: string
}

function GoogleAnalyticsTrackerInner({ measurementId }: GoogleAnalyticsTrackerProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    if (typeof window.gtag !== 'function') {
      return
    }

    window.gtag('config', measurementId, {
      page_path: pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : ''),
    })
  }, [pathname, searchParams, measurementId])

  return null
}

export default function GoogleAnalyticsTracker({ measurementId }: GoogleAnalyticsTrackerProps) {
  return (
    <Suspense fallback={null}>
      <GoogleAnalyticsTrackerInner measurementId={measurementId} />
    </Suspense>
  )
}
