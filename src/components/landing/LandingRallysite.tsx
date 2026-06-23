'use client'

import { EnvironmentIndicator } from '@/components/EnvironmentIndicator'
import Footer from '@/components/Footer'
import { TryAgentCta } from '@/components/landing/try-agent-cta'
import { site } from '@/config/sites'
import { useAuth } from '@/hooks'
import { AuthAPI, MagicLinkResponse } from '@/lib/api/auth.api'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

function CtaHero() {
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const auth = site.auth

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!email.trim() || isLoading) return
    setIsLoading(true)
    setError(null)
    const result: MagicLinkResponse = await AuthAPI.requestMagicLink(email)
    if (result.success) {
      router.push(`/confirmation?email=${encodeURIComponent(email)}`)
    } else {
      setError(result.message)
    }
    setIsLoading(false)
  }

  if (isAuthenticated) {
    return (
      <div className="flex justify-center">
        <Link
          href="/agents"
          className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand)] px-5 py-3 text-[var(--color-brand-foreground)] transition-colors hover:bg-[var(--color-brand-600)] dark:hover:bg-[var(--color-brand-400)]"
        >
          {auth?.authenticatedCtaTitle ?? 'Go to agents'}
          <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-2xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-center"
    >
      <div className="w-full sm:w-auto sm:flex-1">
        <label className="sr-only" htmlFor="cta-email">
          Email
        </label>
        <input
          id="cta-email"
          name="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className="w-full rounded-md border border-gray-200 bg-white px-4 py-3 text-slate-900 shadow-sm transition outline-none focus:border-[var(--color-brand-400)] focus:ring-2 focus:ring-[var(--color-brand-200)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-[var(--color-brand-400)] dark:focus:ring-[var(--color-brand-500)]/30"
          disabled={isLoading}
        />
        {error ? <p className="mt-2 text-sm text-rose-500 dark:text-rose-400">{error}</p> : null}
      </div>
      <button
        type="submit"
        disabled={isLoading || !email.trim()}
        className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--color-brand)] px-5 py-3 text-[var(--color-brand-foreground)] transition-colors hover:bg-[var(--color-brand-600)] disabled:cursor-not-allowed disabled:opacity-70 dark:hover:bg-[var(--color-brand-400)]"
      >
        {isLoading ? 'Sending...' : (auth?.nonAuthenticatedCtaTitle ?? 'Send magic link')}
        <ArrowRight className="h-5 w-5" />
      </button>
    </form>
  )
}

export function LandingRallysite() {
  return (
    <main className="flex min-h-[calc(100dvh-60px)] flex-col">
      <section className="flex flex-1 items-center justify-center bg-gradient-to-b from-white via-white to-gray-100 px-4 py-12 sm:px-6 sm:py-16 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
        <div className="relative z-10 container mx-auto max-w-6xl">
          <div className="text-center">
            <p className="mx-auto mb-8 max-w-3xl text-lg leading-relaxed text-slate-700 sm:mb-10 sm:text-xl md:text-2xl dark:text-slate-300">
              <span className="font-semibold text-[var(--color-brand)] dark:text-[var(--color-brand-400)]">
                RSAI
              </span>{' '}
              is Your Agentic Companion for America&apos;s National Interests
            </p>
            <div className="mt-8 flex justify-center">
              <CtaHero />
            </div>
            <TryAgentCta />
          </div>
        </div>
      </section>
      {/* <EnvironmentIndicator /> */}
      <Footer />
    </main>
  )
}
