'use client'

import CallToAction from '@/components/auth/CallToAction'
import Footer from '@/components/Footer'
import { TryAgentCta } from '@/components/landing/try-agent-cta'
import Image from 'next/image'

export function LandingBttb() {
  return (
    <div className="w-full">
      <section className="relative isolate overflow-hidden bg-white px-6 py-20 text-center sm:py-28 lg:px-8 dark:bg-slate-900">
        <div className="mx-auto max-w-3xl">
          <div className="text-4xl font-semibold tracking-tight text-balance text-slate-900 sm:text-5xl dark:text-slate-100">
            Turn today&apos;s Scripture into real life change. Start your spiritual workout now.
          </div>
          <div className="mx-auto mt-6 max-w-xl text-lg leading-8 text-pretty text-slate-700 dark:text-slate-300">
            Move beyond simply consuming God&apos;s Word into living it through the 4 R&apos;s - Receive, Reflect,
            Respond, and Reveal. In just minutes a day, build habits that strengthen your faith and help you move closer
            to Jesus today than you were yesterday.
          </div>
          <div className="mt-10 flex w-full items-center justify-center">
            <CallToAction variant="hero" />
          </div>
          <TryAgentCta />
        </div>
        <svg
          viewBox="0 0 1024 1024"
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -z-10 size-256 -translate-x-1/2 mask-[radial-gradient(closest-side,white,transparent)]"
        >
          <circle r={512} cx={512} cy={512} fill="url(#cta-grad)" fillOpacity="0.7" />
          <defs>
            <radialGradient id="cta-grad">
              <stop stopColor="#ffe19c" />
              <stop offset={0.7} stopColor="#ffc878" />
              <stop offset={1} stopColor="#ffaa2a" />
            </radialGradient>
          </defs>
        </svg>
      </section>

      <section className="w-full px-4 py-12 text-center">
        <div className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-slate-100">
          Find Daily Encouragement
        </div>
        <div className="mx-auto max-w-2xl text-lg leading-8 text-slate-700 sm:text-xl dark:text-slate-300">
          Be guided through Scripture in a way that connects to your real life. Each quick, ready-to-go workout makes it
          easy to show up - and we&apos;ll encourage and guide you the rest of the way.
        </div>
      </section>

      <section className="w-full">
        <Image
          src="https://images.bttb.ai/beach-runners-1920.jpg"
          alt="Bible and journal on table"
          width={1920}
          height={564}
          className="max-h-[48vh] min-h-[28vh] w-full object-cover object-left"
          priority
        />
      </section>

      <section className="w-full px-4 py-12 text-center">
        <div className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-slate-100">Grow In Community</div>
        <div className="mx-auto max-w-2xl text-lg leading-8 text-slate-700 sm:text-xl dark:text-slate-300">
          Stay motivated and supported as you keep showing up. Track your progress, return each day, and grow alongside
          others who are serious about living out their faith.
        </div>
      </section>

      <section className="w-full">
        <Image
          src="https://images.bttb.ai/bible-study-community-1920.jpg"
          alt="Quiet morning devotional"
          width={1920}
          height={564}
          className="max-h-[48vh] min-h-[28vh] w-full object-cover object-left"
          priority={false}
        />
      </section>
      <Footer />
    </div>
  )
}
