import { Header } from '@/components/Header'

interface UserPagesLayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: UserPagesLayoutProps) {
  return (
    // <div className="mx-auto max-w-full bg-white sm:max-w-2xl dark:bg-zinc-900 dark:ring-zinc-300/20">
    <div className="mx-auto w-full bg-white dark:bg-zinc-900 dark:ring-zinc-300/20">
      <Header />
      <main>{children}</main>
    </div>
  )
}
