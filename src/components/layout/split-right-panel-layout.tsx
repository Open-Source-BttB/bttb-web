'use client'

import { ReactNode } from 'react'

interface SplitRightPanelLayoutProps {
  isOpen: boolean
  left: ReactNode
  right: ReactNode
}

/**
 * Single layout tree so `left` and `right` are each mounted once (avoids duplicate
 * API calls from panel content like Survey Monkey when shown on both breakpoints).
 */
export default function SplitRightPanelLayout({ isOpen, left, right }: SplitRightPanelLayoutProps) {
  return (
    <div className="min-h-0 flex-1 overflow-hidden">
      <div
        className={`flex h-full min-h-0 lg:grid lg:transition-[grid-template-columns] lg:duration-300 lg:ease-in-out ${
          isOpen ? 'lg:[grid-template-columns:minmax(0,1fr)_minmax(0,1fr)]' : 'lg:[grid-template-columns:minmax(0,1fr)_0px]'
        }`}
      >
        {/* Left: on mobile hidden when panel open; on desktop always in first column */}
        <div
          className={`min-h-0 min-w-0 flex-1 flex-col overflow-hidden ${isOpen ? 'hidden lg:flex' : 'flex'}`}
        >
          <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">{left}</div>
        </div>

        {/* Right: on mobile visible when panel open; on desktop second column (0px when closed) */}
        <div
          className={`min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-slate-50 dark:bg-slate-800 ${
            isOpen ? 'flex' : 'hidden'
          } lg:block lg:transition-opacity lg:duration-300 lg:ease-in-out ${
            isOpen ? 'lg:ml-1 lg:opacity-100 lg:pointer-events-auto' : 'lg:opacity-0 lg:pointer-events-none'
          }`}
        >
          <div
            className={`flex h-full min-h-0 min-w-0 flex-col overflow-hidden lg:transition-transform lg:duration-300 lg:ease-in-out ${
              isOpen ? 'lg:translate-x-0' : 'lg:translate-x-4'
            }`}
          >
            {right}
          </div>
        </div>
      </div>
    </div>
  )
}
