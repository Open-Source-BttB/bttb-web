import { Spinner } from '@/ui'

export default function VerifyLoading() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-white via-white to-gray-100 p-4 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md rounded-2xl border border-gray-500/60 bg-white/10 p-8 text-center backdrop-blur-sm dark:border-gray-700/60 dark:bg-gray-800/10">
        <h1 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">Verifying your session...</h1>
        <Spinner className="mx-auto h-8 w-8 text-gray-900 dark:text-white" />
      </div>
    </div>
  )
}
