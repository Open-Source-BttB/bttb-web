'use client'

import { Button } from '@/ui-kit'
import { ShieldExclamationIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'

interface ProtectedRouteNoticeProps {
  requiredRole: string
  currentUserRole?: string
}

export function ProtectedRouteNotice({ requiredRole, currentUserRole }: ProtectedRouteNoticeProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 dark:bg-slate-900">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20">
          <ShieldExclamationIcon className="h-8 w-8 text-red-600 dark:text-red-400" />
        </div>

        <h1 className="mb-4 text-2xl font-bold text-slate-900 dark:text-slate-100">Access Restricted</h1>

        <p className="mb-6 text-slate-600 dark:text-slate-400">
          This page requires {requiredRole} access level or higher.{' '}
          {currentUserRole && <span className="font-medium">Your current role is {currentUserRole}.</span>}
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button href="/" className="w-full sm:w-auto">
            Go Home
          </Button>

          <Button plain href="/my-profile" className="w-full sm:w-auto">
            View Profile
          </Button>
        </div>
      </div>
    </div>
  )
}
