'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef } from 'react'

interface MetaPixelTrackerProps {
  pixelId: string
}

function MetaPixelTrackerInner({ pixelId }: MetaPixelTrackerProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    if (typeof window.fbq !== 'function') {
      return
    }

    window.fbq('track', 'PageView')
  }, [pathname, searchParams, pixelId])

  return null
}

export default function MetaPixelTracker({ pixelId }: MetaPixelTrackerProps) {
  return (
    <Suspense fallback={null}>
      <MetaPixelTrackerInner pixelId={pixelId} />
    </Suspense>
  )
}
