export {}

declare global {
  interface Window {
    // Google Analytics (gtag.js)
    gtag?: (...args: unknown[]) => void
    dataLayer?: unknown[]
    // Meta Pixel
    fbq?: (...args: unknown[]) => void
    _fbq?: (...args: unknown[]) => void
  }
}
