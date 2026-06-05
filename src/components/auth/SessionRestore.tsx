'use client'

import { AuthAPI } from '@/api/auth.api'
import { isPublicRoute } from '@/lib/public-routes'
import { Loader2 } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { User } from './types'

// Track active restore attempts
let activeRestoreCount = 0

export function SessionRestore({ doSetUser }: { doSetUser?: (user: User | null) => void }) {
  const router = useRouter()
  const pathname = usePathname()
  const isPublic = isPublicRoute(pathname)
  const [isRefreshing, setIsRefreshing] = useState(!isPublic)

  useEffect(() => {
    if (isPublic) {
      setIsRefreshing(false)
      return
    }

    const attemptRestore = async () => {
      // If another instance is already restoring, wait briefly and check user
      if (activeRestoreCount > 0) {
        await new Promise((resolve) => setTimeout(resolve, 1000))
        try {
          const user = await AuthAPI.getUser()
          if (user) {
            if (doSetUser) doSetUser(user)
            else router.refresh()
            return
          }
        } catch (error) {
          // If error getting user, continue with normal flow
        }
      }

      try {
        activeRestoreCount++
        const success = await AuthAPI.refreshToken()
        if (success) {
          const user = await AuthAPI.getUser()
          if (doSetUser) doSetUser(user)
          else router.refresh()
          return
        }

        if (!isPublicRoute(pathname)) {
          router.push('/login')
        }
      } catch (error) {
        console.error('Session restore error:', error)
        if (!isPublicRoute(pathname)) {
          router.push('/login')
        }
      } finally {
        activeRestoreCount--
        // Keep the overlay on protected routes until navigation completes.
        if (isPublic) {
          setIsRefreshing(false)
        }
      }
    }

    attemptRestore()

    // Cleanup if component unmounts during restore
    return () => {
      if (activeRestoreCount > 0) activeRestoreCount--
    }
  }, [router, pathname, doSetUser, isPublic])

  if (isPublic) return null

  // Show the skeleton while refreshing
  if (isRefreshing) {
    return (
      <>
        {/* Overlay with loading message */}
        <div className="pointer-events-none fixed inset-0 z-[60] bg-white/50 backdrop-blur-sm dark:bg-gray-900/50">
          <div className="flex min-h-screen items-center justify-center">
            <div className="rounded-2xl border border-gray-200/50 bg-white/10 p-8 text-center backdrop-blur-sm dark:border-gray-700/50 dark:bg-gray-800/10">
              <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400" />
              <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">Restoring your session...</h2>
              <p className="text-gray-600 dark:text-gray-400">Please wait while we restore your session</p>
            </div>
          </div>
        </div>
      </>
    )
  }

  // Return null when not refreshing - this allows the underlying content to show through
  return null
}
