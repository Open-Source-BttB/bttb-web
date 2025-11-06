interface AdminPagesLayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: AdminPagesLayoutProps) {
  return (
    <div className="mx-auto w-full bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      {/* <Header /> */}
      <main>{children}</main>
    </div>
  )
}
