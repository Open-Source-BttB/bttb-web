import { Header } from "@/components/Header";

interface AdminPagesLayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: AdminPagesLayoutProps) {
  return (
    <div className="w-full mx-auto bg-white dark:bg-zinc-900 dark:ring-zinc-300/20">
      <Header />
      <main className="pt-16">{children}</main>
    </div>
  );
}
