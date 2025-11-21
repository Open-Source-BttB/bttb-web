import { Header } from '@/components/Header'
import { GoogleAnalytics } from '@/components/analytics'
import { config } from '@/config/environment'
import clsx from 'clsx'
import { GeistMono } from 'geist/font/mono'
import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { Providers } from './providers'

const InterVariable = localFont({
  variable: '--font-inter',
  src: [
    { path: './InterVariable.woff2', style: 'normal' },
    { path: './InterVariable-Italic.woff2', style: 'italic' },
  ],
})
export const metadata: Metadata = {
  title: 'bttb.ai - Spiritual Workouts',
  description: 'Daily spiritual workouts and mindfulness exercises',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={clsx(GeistMono.variable, InterVariable.variable, 'antialiased')}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
        {/* <body className="min-h-screen bg-blue-300"> */}
        <div className="isolate">
          {/* <div>{children}</div> */}
          <Providers>
            {config.analytics && <GoogleAnalytics measurementId={config.analytics.measurementId} />}
            <Header />
            {children}
          </Providers>
        </div>
      </body>
    </html>
  )
}
