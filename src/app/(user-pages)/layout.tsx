import { Header } from '@/components/Header'

interface UserPagesLayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: UserPagesLayoutProps) {
  return (
    <div className="mx-auto max-w-md bg-white sm:max-w-lg md:max-w-xl dark:bg-zinc-900 dark:ring-zinc-300/20">
      <Header />
      <main className="p-3">{children}</main>
    </div>
  )
}
