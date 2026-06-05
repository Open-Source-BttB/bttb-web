'use client'

import { InformationCircleIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'

export default function GuestTrialPanelBanner() {
  return (
    <div
      role="status"
      className="rounded-lg border border-l-4 border-amber-200/90 border-l-amber-400 bg-amber-50/95 px-3 py-2.5 shadow-sm dark:border-amber-800/55 dark:border-l-amber-500 dark:bg-amber-950/30"
    >
      <div className="flex items-start gap-2.5">
        <InformationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
        <div className="min-w-0 space-y-1 text-sm leading-relaxed">
          <p className="font-semibold text-amber-950 dark:text-amber-50">Trial mode — view only</p>

          {/* Below lg: panel covers chat — point users back to trial chat */}
          <div className="space-y-1 lg:hidden">
            <p className="text-xs leading-snug text-amber-900/85 dark:text-amber-100/85">
              Panel settings are read-only and interaction here is limited. Close this panel to return to trial chat.
            </p>
            <p className="text-xs text-amber-900/85 dark:text-amber-100/85">
              <Link
                href="/"
                className="font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                Create an account
              </Link>{' '}
              for full access.
            </p>
          </div>

          {/* lg+: chat stays visible beside the panel */}
          <div className="hidden space-y-1 lg:block">
            <p className="text-amber-900/85 dark:text-amber-100/85">
              You&apos;re exploring a demo assistant. Panel settings are read-only and interaction here is limited. Chat
              on the left is available within trial limits.
            </p>
            <p className="text-amber-900/85 dark:text-amber-100/85">
              <Link
                href="/"
                className="font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                Create an account
              </Link>{' '}
              to edit agents and unlock the full experience.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
