'use client'

import { ErrorBanner } from '@/ui-kit'
import { useEffect, useState } from 'react'

const SESSION_KEY = 'admin-emails-demo-banner-dismissed'

export function AdminEmailsDemoBanner() {
  const [mounted, setMounted] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const dismissed = sessionStorage.getItem(SESSION_KEY) === '1'
      setIsVisible(!dismissed)
    } catch {
      setIsVisible(true)
    }
  }, [])

  if (!mounted || !isVisible) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 top-2 z-50 flex justify-center px-4">
      <div className="pointer-events-auto w-full max-w-4xl">
        <ErrorBanner
          variant="warning"
          message="This Emails admin area uses dummy/test data and isn't connected to a real backend yet. It's for testing and UI preview purposes only."
          onClose={() => {
            try {
              sessionStorage.setItem(SESSION_KEY, '1')
            } catch {}
            setIsVisible(false)
          }}
        />
      </div>
    </div>
  )
}
