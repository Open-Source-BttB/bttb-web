'use client'

import { useEffect } from 'react'

/**
 * Keeps `--viewport-height` in sync with the visible viewport (mobile browser
 * chrome included). Used by `.h-app-content` so chat shells fit the screen.
 */
export function ViewportHeightSync() {
  useEffect(() => {
    function syncViewportHeight() {
      const height = window.visualViewport?.height ?? window.innerHeight
      document.documentElement.style.setProperty('--viewport-height', `${height}px`)
      document.documentElement.classList.add('viewport-synced')
    }

    syncViewportHeight()

    const viewport = window.visualViewport
    viewport?.addEventListener('resize', syncViewportHeight)
    viewport?.addEventListener('scroll', syncViewportHeight)
    window.addEventListener('resize', syncViewportHeight)
    window.addEventListener('orientationchange', syncViewportHeight)

    return () => {
      viewport?.removeEventListener('resize', syncViewportHeight)
      viewport?.removeEventListener('scroll', syncViewportHeight)
      window.removeEventListener('resize', syncViewportHeight)
      window.removeEventListener('orientationchange', syncViewportHeight)
    }
  }, [])

  return null
}
