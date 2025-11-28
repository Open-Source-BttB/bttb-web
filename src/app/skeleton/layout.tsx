interface UserPagesLayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: UserPagesLayoutProps) {
  return (
    // <div className="mx-auto max-w-full bg-white sm:max-w-2xl dark:bg-zinc-900 dark:ring-zinc-300/20">
    <div className="mx-auto w-full bg-white dark:bg-zinc-900 dark:ring-zinc-300/20">
      {/* Skeleton for Header */}
      <div className="flex h-[60px] max-h-[60px] min-h-[60px] flex-none animate-pulse items-center justify-between bg-white px-4 shadow-md shadow-zinc-900/5 backdrop-blur-xs transition duration-500 sm:px-6 lg:px-8 dark:bg-slate-900/95 dark:backdrop-blur-sm dark:[@supports(backdrop-filter:blur(0))]:bg-zinc-900/75">
        {/* Logo Skeleton */}
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-700" />
        </div>

        {/* Right section skeleton (e.g., avatar/buttons) */}
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700" />
        </div>
      </div>
      <main>{children}</main>
    </div>
  )
}
