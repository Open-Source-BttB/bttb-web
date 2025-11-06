import CallToAction from '@/components/auth/CallToAction'
import { EnvironmentIndicator } from '@/components/EnvironmentIndicator'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <div className="w-full">
      {/* Intro Text (Full Width) */}
      {/* <section className="w-full px-4 py-14 text-center">
        <div className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-balance text-gray-900 sm:text-5xl">
          {heroContent.title}
        </div>
        <div className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-pretty text-gray-700 sm:text-xl">
          {heroContent.description}
        </div>
      </section> */}

      {/* CTA Section - full-width hero style */}
      <section className="relative isolate overflow-hidden bg-white px-6 py-20 text-center sm:py-28 lg:px-8 dark:bg-slate-900">
        <div className="mx-auto max-w-3xl">
          <div className="text-4xl font-semibold tracking-tight text-balance text-slate-900 sm:text-5xl dark:text-slate-100">
            Boost your spiritual rhythm. Start your daily workout today.
          </div>
          <div className="mx-auto mt-6 max-w-xl text-lg leading-8 text-pretty text-slate-700 dark:text-slate-300">
            Short, focused prompts help you pause, reflect, and apply Scripture. Join in and build a sustainable daily
            habit.
          </div>
          <div className="mt-10 flex w-full items-center justify-center">
            <CallToAction variant="hero" />
          </div>
        </div>
        <svg
          viewBox="0 0 1024 1024"
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -z-10 size-256 -translate-x-1/2 mask-[radial-gradient(closest-side,white,transparent)]"
        >
          <circle r={512} cx={512} cy={512} fill="url(#cta-grad)" fillOpacity="0.7" />
          <defs>
            <radialGradient id="cta-grad">
              <stop stopColor="#0d2850" />
              <stop offset={0.7} stopColor="#274472" />
              <stop offset={1} stopColor="#456fa0" />
            </radialGradient>
          </defs>
        </svg>
      </section>

      {/* Alternating full-width sections: text, image, text, image */}
      <section className="w-full px-4 py-12 text-center">
        <div className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-slate-100">
          Find Daily Encouragement
        </div>
        <div className="mx-auto max-w-2xl text-lg leading-8 text-slate-700 sm:text-xl dark:text-slate-300">
          Build a steady rhythm of reflection and Scripture. Short, focused prompts help you slow down, pray, and apply
          timeless truth to everyday life.
        </div>
      </section>

      <section className="w-full">
        <img
          src="https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1920&auto=format&fit=crop"
          alt="Bible and journal on table"
          className="h-[48vh] w-full object-cover"
        />
      </section>

      <section className="w-full px-4 py-12 text-center">
        <div className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-slate-100">Grow In Community</div>
        <div className="mx-auto max-w-2xl text-lg leading-8 text-slate-700 sm:text-xl dark:text-slate-300">
          Stay connected and encouraged. Track your progress, return daily, and keep moving forward—one simple step at a
          time.
        </div>
      </section>

      <section className="w-full">
        <img
          src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1920&auto=format&fit=crop"
          alt="Quiet morning devotional"
          className="h-[48vh] w-full object-cover"
        />
      </section>
      <EnvironmentIndicator />
      <Footer />
    </div>
  )
}
