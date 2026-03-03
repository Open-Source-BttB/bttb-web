'use client'

import { ReactNode } from 'react'

interface SplitRightPanelLayoutProps {
  isOpen: boolean
  left: ReactNode
  right: ReactNode
}

export default function SplitRightPanelLayout({ isOpen, left, right }: SplitRightPanelLayoutProps) {
  return (
    <div className="min-h-0 flex-1 overflow-hidden">
      {/* Mobile/tablet: keep single-panel behavior */}
      <div className="flex h-full min-h-0 lg:hidden">
        <div className={`${isOpen ? 'hidden' : 'flex'} min-h-0 min-w-0 flex-1 flex-col overflow-hidden`}>{left}</div>
        <div
          className={`${
            isOpen ? 'flex' : 'hidden'
          } min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-slate-50 dark:bg-slate-800`}
        >
          {right}
        </div>
      </div>

      {/* Desktop: animate track sizes like Tailwind app shells */}
      <div
        className={`hidden h-full min-h-0 lg:grid lg:transition-[grid-template-columns] lg:duration-300 lg:ease-in-out ${
          isOpen
            ? 'lg:[grid-template-columns:minmax(0,1fr)_minmax(0,1fr)]'
            : 'lg:[grid-template-columns:minmax(0,1fr)_0px]'
        }`}
      >
        <div className="min-h-0 min-w-0 overflow-hidden">
          <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">{left}</div>
        </div>

        <div
          className={`min-h-0 min-w-0 overflow-hidden bg-slate-50 transition-opacity duration-300 ease-in-out dark:bg-slate-800 ${
            isOpen ? 'ml-1 opacity-100' : 'opacity-0'
          } ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
        >
          <div
            className={`flex h-full min-h-0 min-w-0 flex-col overflow-hidden transition-transform duration-300 ease-in-out ${
              isOpen ? 'translate-x-0' : 'translate-x-4'
            }`}
          >
            {right}
          </div>
        </div>
      </div>
    </div>
  )
}
