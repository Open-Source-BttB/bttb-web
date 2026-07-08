import { GoogleAnalytics, MetaPixel } from '@/components/analytics'
import { EmailLinkBanner } from '@/components/email-link-banner'
import { Header } from '@/components/Header'
import { config } from '@/config/environment'
import { site } from '@/config/sites'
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
  title: site.metadata.title,
  description: site.metadata.description,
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
      style={site.brandPalette as React.CSSProperties}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
        {config.features.analytics && config.analytics && (
          <GoogleAnalytics measurementId={config.analytics.measurementId} />
        )}
        {config.features.analytics && site.metaPixel?.enabled && site.metaPixel.pixelId && (
          <MetaPixel pixelId={site.metaPixel.pixelId} />
        )}
        <div className="isolate">
          <Providers>
            <Header />
            <EmailLinkBanner />
            {children}
          </Providers>
        </div>
      </body>
    </html>
  )
}
