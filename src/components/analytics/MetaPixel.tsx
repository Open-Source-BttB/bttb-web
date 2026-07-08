import Script from 'next/script'
import MetaPixelTracker from './MetaPixelTracker'

interface MetaPixelProps {
  pixelId: string
}

/**
 * Loads the Meta Pixel bootstrap script and fires the initial PageView.
 * Uses the `afterInteractive` strategy (Next.js recommended for analytics):
 * the script is injected early but does not block first render, keeping
 * Core Web Vitals healthy. SPA route-change PageView tracking is handled
 * by MetaPixelTracker.
 *
 * Kept as a Server Component so the inline snippet is not shipped in the
 * client bundle.
 */
export default function MetaPixel({ pixelId }: MetaPixelProps) {
  return (
    <>
      <Script
        id="meta-pixel"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window,document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init','${pixelId}');
            fbq('track','PageView');
          `,
        }}
      />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: 'none' }}
          src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
      <MetaPixelTracker pixelId={pixelId} />
    </>
  )
}
