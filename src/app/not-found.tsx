import { Header } from '@/components/Header'
import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-6 py-24">
      <div className="text-center">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">404</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-balance text-slate-900 dark:text-slate-100">
          Page not found
        </h1>
        <p className="mt-3 max-w-xl text-balance text-slate-600 dark:text-slate-300">
          Sorry, we couldn't find the page you're looking for. It may have been moved or removed.
        </p>

        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:outline-none dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800/60 dark:focus:ring-slate-600"
          >
            Back to homepage
          </Link>
        </div>
      </div>
    </main>
    // <main className="mx-auto max-w-7xl px-6 py-32 text-center sm:py-40 lg:px-8">
    //   <p className="text-zinc text-base/8 font-semibold">404</p>
    //   <h1 className="text-zinc mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Page not found</h1>
    //   <p className="text-zinc/70 mt-6 text-lg font-medium text-pretty sm:text-xl/8">
    //     Sorry, we couldn't find the page you're looking for.
    //   </p>
    //   <div className="mt-10 flex justify-center">
    //     <a href="#" className="text-zinc hover:text-zinc/90 text-sm/7 font-semibold">
    //       <span aria-hidden="true">&larr;</span> Back to home
    //     </a>
    //   </div>
    // </main>
  )
}
