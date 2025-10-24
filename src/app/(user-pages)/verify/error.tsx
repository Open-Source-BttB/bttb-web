'use client'

import Link from 'next/link'

export default function Error({ error }: { error: Error }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-white via-white to-gray-100 p-4 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md rounded-2xl border border-gray-500/60 bg-white/10 p-8 text-center backdrop-blur-sm dark:border-gray-700/60 dark:bg-gray-800/10">
        <h1 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">Verification Failed</h1>
        <p className="mb-6 text-red-600 dark:text-red-400">{error.message}</p>
        <Link
          href="/login"
          className="inline-block rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
        >
          Back to Login
        </Link>
      </div>
    </div>
  )
}
