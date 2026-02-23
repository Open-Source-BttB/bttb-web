'use client'

interface Props {
  children: React.ReactNode
  footer: React.ReactNode
}

export function SettingsSectionLayout({ children, footer }: Props) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>
      <div className="sticky bottom-0 shrink-0 border-t border-gray-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
        {footer}
      </div>
    </div>
  )
}
