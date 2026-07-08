import Script from 'next/script'
import GoogleAnalyticsTracker from './GoogleAnalyticsTracker'

interface GoogleAnalyticsProps {
  measurementId: string
}

/**
 * Loads Google Analytics (gtag.js) using the `afterInteractive` strategy
 * (Next.js recommended for analytics). SPA route-change tracking is handled
 * by GoogleAnalyticsTracker.
 *
 * Kept as a Server Component so the inline init snippet is not shipped in
 * the client bundle.
 */
export default function GoogleAnalytics({ measurementId }: GoogleAnalyticsProps) {
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script
        id="google-analytics-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${measurementId}', { page_path: window.location.pathname + window.location.search });
          `,
        }}
      />
      <GoogleAnalyticsTracker measurementId={measurementId} />
    </>
  )
}
