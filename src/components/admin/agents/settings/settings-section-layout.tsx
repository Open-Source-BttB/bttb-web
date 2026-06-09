'use client'

interface Props {
  children: React.ReactNode
  footer: React.ReactNode
}

export function SettingsSectionLayout({ children, footer }: Props) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <div className="mobile-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:p-6">
        {children}
      </div>
      {footer ? (
        <div className="shrink-0 border-t border-gray-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
          {footer}
        </div>
      ) : null}
    </div>
  )
}
