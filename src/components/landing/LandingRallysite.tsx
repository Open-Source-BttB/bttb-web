'use client'

import { EnvironmentIndicator } from '@/components/EnvironmentIndicator'
import Footer from '@/components/Footer'
import { TryAgentCta } from '@/components/landing/try-agent-cta'
import { site } from '@/config/sites'
import { useAuth } from '@/hooks'
import { AuthAPI, MagicLinkResponse } from '@/lib/api/auth.api'
import { ArrowRight, Bot as BotIcon, Brain, Clock, Lock, Puzzle, Scale, Sparkles, Wrench } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

const quickBenefits = [
  {
    icon: Lock,
    title: 'Secure & Private',
    description: 'Your data and customizations are always protected and private',
  },
  { icon: Sparkles, title: 'Instant Setup', description: 'Get started in minutes with email-based authentication' },
  { icon: Brain, title: 'Smart Adaptation', description: 'AI agents that learn and adapt to your specific needs' },
]

const features = [
  {
    icon: Puzzle,
    title: 'Flexible Integration',
    description: 'Seamlessly integrate AI agents into your existing workflows with our flexible API.',
  },
  {
    icon: Wrench,
    title: 'Custom Solutions',
    description: 'Build and customize AI solutions tailored to your specific needs and requirements.',
  },
  {
    icon: Scale,
    title: 'Scalable Architecture',
    description:
      'Our platform grows with you, handling everything from small projects to enterprise-scale deployments.',
  },
  {
    icon: Clock,
    title: 'Faster Shipping',
    description: 'Iterate quickly with transparent prompts, reusable themes, and guided memory updates.',
  },
  {
    icon: BotIcon,
    title: 'Multi-agent Ready',
    description: 'Compose multiple agents that collaborate, each tuned for specific tasks and audiences.',
  },
  {
    icon: Sparkles,
    title: 'Human-in-the-loop',
    description: 'Retain full oversight with clear actions, audit trails, and configurable guardrails.',
  },
]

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
  const { isAuthenticated } = useAuth()
  const auth = site.auth

  return (
    <main className="h-full">
      <section className="flex items-center justify-center bg-gradient-to-b from-white via-white to-gray-100 px-4 py-12 sm:px-6 sm:py-16 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
        <div className="relative z-10 container mx-auto max-w-6xl">
          <div className="mb-12 text-center sm:mb-16">
            <div className="mb-6 flex items-center justify-center sm:mb-8">
              <h1 className="text-4xl font-bold text-slate-900 sm:text-5xl md:text-7xl dark:text-slate-100">
                {site.name}
              </h1>
            </div>
            <p className="mx-auto mb-8 max-w-3xl text-lg leading-relaxed text-slate-700 sm:mb-10 sm:text-xl md:text-2xl dark:text-slate-300">
              Experience the next generation of AI agents with unprecedented transparency and control. Create,
              customize, and deploy AI solutions that truly understand your needs.
            </p>
            <div className="mb-10 flex flex-col items-center justify-center gap-4 sm:mb-12 sm:flex-row sm:gap-8">
              <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                <Sparkles className="h-5 w-5" />
                <span>Transparent AI Prompts</span>
              </div>
              <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                <Brain className="h-5 w-5" />
                <span>Customizable Memory</span>
              </div>
              <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                <BotIcon className="h-5 w-5" />
                <span>Multiple Agent Themes</span>
              </div>
            </div>
            <div className="mt-8 flex justify-center">
              <CtaHero />
            </div>
            <TryAgentCta />
          </div>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {quickBenefits.map((b) => (
              <div
                key={b.title}
                className="rounded-xl border border-gray-200/50 bg-white/10 p-6 text-center backdrop-blur-sm dark:border-slate-700/50 dark:bg-slate-800/10"
              >
                <b.icon className="mx-auto mb-3 h-8 w-8 text-slate-700 dark:text-slate-300" />
                <h3 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">{b.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{b.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-12 sm:px-6 sm:py-24 dark:bg-slate-900">
        <div className="container mx-auto">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="mb-6 text-3xl font-bold sm:mb-8 sm:text-4xl">About {site.name}</h2>
            <p className="text-lg leading-relaxed text-slate-700 sm:text-xl dark:text-slate-300">
              {site.name} is a flexible collection of AI agents. Unlike traditional AI agents that keep their prompts
              and memory secret, we expose these elements to you. Create as many agents or themes as you want, tailored
              to your specific needs.
            </p>
          </div>
        </div>
      </section>

      <section id="get-started" className="bg-slate-50 px-4 py-20 sm:px-6 dark:bg-slate-800/50">
        <div className="container mx-auto max-w-5xl">
          {isAuthenticated ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <h3 className="mb-3 text-3xl font-semibold text-slate-900 dark:text-slate-100">
                {auth?.authenticatedTitle ?? 'Welcome back!'}
              </h3>
              <p className="mb-6 text-lg text-slate-700 dark:text-slate-300">
                {auth?.authenticatedDescription ??
                  "You're already signed in. Continue to your personalized AI experience."}
              </p>
              <Link
                href="/agents"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--color-brand)] px-5 py-3 text-[var(--color-brand-foreground)] transition-colors hover:bg-[var(--color-brand-600)] dark:hover:bg-[var(--color-brand-400)]"
              >
                Continue to agents
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="rounded-2xl border border-gray-200 bg-white p-8 dark:border-slate-700 dark:bg-slate-900">
                  <div className="mb-4 flex items-center gap-3 text-[var(--color-brand)] dark:text-[var(--color-brand-400)]">
                    <Sparkles className="h-6 w-6" />
                    <span className="text-sm font-semibold tracking-wide uppercase">Quick Start</span>
                  </div>
                  <h3 className="mb-3 text-2xl font-semibold text-slate-900 dark:text-slate-100">New here?</h3>
                  <p className="text-slate-700 dark:text-slate-300">
                    Explore ready-to-use agent templates and tailor prompts, memory, and behavior to your workflow.
                  </p>
                </div>
                <div className="rounded-2xl border border-gray-200 bg-white p-8 dark:border-slate-700 dark:bg-slate-900">
                  <div className="mb-4 flex items-center gap-3 text-[var(--color-brand)] dark:text-[var(--color-brand-400)]">
                    <Clock className="h-6 w-6" />
                    <span className="text-sm font-semibold tracking-wide uppercase">Returning User</span>
                  </div>
                  <h3 className="mb-3 text-2xl font-semibold text-slate-900 dark:text-slate-100">Back for more?</h3>
                  <p className="text-slate-700 dark:text-slate-300">
                    Pick up where you left off, manage agent themes, review memory, and ship your next update with
                    confidence.
                  </p>
                </div>
              </div>
              <div className="mt-10">
                <CtaHero />
              </div>
            </>
          )}
        </div>
      </section>

      <section className="bg-gradient-to-b from-white via-white to-gray-100 px-4 py-24 sm:px-6 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
        <div className="container mx-auto">
          <h2 className="mb-8 text-center text-3xl font-bold sm:mb-16 sm:text-4xl">Why {site.name}?</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 md:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-gray-200 p-6 transition-colors hover:border-[var(--color-brand-300)] dark:border-slate-700 dark:hover:border-[var(--color-brand-500)]/50"
              >
                <f.icon className="mb-4 h-10 w-10 text-[var(--color-brand)] dark:text-[var(--color-brand-400)]" />
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-slate-100">{f.title}</h3>
                <p className="text-sm text-slate-700 dark:text-slate-300">{f.description}</p>
              </div>
            ))}
          </div>
          <div className="mx-auto mt-16 max-w-md rounded-2xl border border-gray-400 bg-white/10 p-6 backdrop-blur-sm dark:border-slate-600 dark:bg-slate-800/10">
            <p className="mb-6 text-center text-slate-700 dark:text-slate-300">
              Coming Soon: Detailed documentation, use cases, and advanced features
            </p>
            <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-200 px-4 py-3 font-semibold text-[var(--color-brand)] transition-colors hover:bg-gray-300 dark:bg-slate-800 dark:text-[var(--color-brand-400)] dark:hover:bg-slate-700">
              <Sparkles className="h-5 w-5" />
              Stay Updated
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>
      <EnvironmentIndicator />
      <Footer />
    </main>
  )
}
