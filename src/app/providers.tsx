import AuthProvider from '@/components/auth/AuthProvider'
import { ToastProvider } from '@/components/toast'
import { site } from '@/config/sites'
import { ThemeProvider } from 'next-themes'

export function Providers({ children }: { children: React.ReactNode }) {
  const defaultTheme = site.defaultTheme ?? 'system'

  return (
    <ThemeProvider attribute="class" defaultTheme={defaultTheme} enableSystem disableTransitionOnChange>
      <ToastProvider>
        <AuthProvider>{children}</AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
