import AuthProvider from '@/components/auth/AuthProvider'
import { ToastProvider } from '@/components/toast'
import { ViewportHeightSync } from '@/components/viewport-height-sync'
import { site } from '@/config/sites'
import { ThemeProvider } from 'next-themes'

export function Providers({ children }: { children: React.ReactNode }) {
  const defaultTheme = site.defaultTheme ?? 'system'

  return (
    <ThemeProvider attribute="class" defaultTheme={defaultTheme} enableSystem disableTransitionOnChange>
      <ViewportHeightSync />
      <ToastProvider>
        <AuthProvider>{children}</AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
