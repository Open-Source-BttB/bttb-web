export function ChatPageSkeleton() {
  return (
    <div className="relative min-h-screen bg-white dark:bg-gray-900">
      {/* Blur Overlay */}
      <div className="absolute inset-0 z-20 bg-white/50 backdrop-blur-xs dark:bg-gray-900/50" />

      {/* Content under blur */}
      <div className="relative flex h-screen flex-col">
        {/* Chat Area */}
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto">
            <div className="container mx-auto max-w-4xl px-4 py-4">
              <div className="flex flex-col space-y-6">
                {/* Assistant Message */}
                <div className="flex max-w-3xl flex-col">
                  <div className="mb-1 ml-1 text-sm text-gray-500 dark:text-gray-400">Assistant</div>
                  <div className="rounded-lg bg-white px-6 py-4 shadow-sm dark:bg-gray-900">
                    <div className="space-y-2">
                      <div className="h-4 w-[600px] animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                      <div className="h-4 w-[500px] animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                    </div>
                  </div>
                </div>

                {/* User Message */}
                <div className="flex flex-col items-end">
                  <div className="mr-1 mb-1 text-sm text-gray-500 dark:text-gray-400">You</div>
                  <div className="rounded-lg bg-indigo-500 px-6 py-3 text-white">
                    <div className="h-4 w-16 animate-pulse rounded bg-indigo-500" />
                  </div>
                </div>

                {/* Assistant Question */}
                <div className="flex max-w-3xl flex-col">
                  <div className="mb-1 ml-1 text-sm text-gray-500 dark:text-gray-400">Assistant</div>
                  <div className="rounded-lg bg-white px-6 py-4 shadow-sm dark:bg-gray-900">
                    <div className="h-4 w-[400px] animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                  </div>
                </div>

                {/* User Message */}
                <div className="flex flex-col items-end">
                  <div className="mr-1 mb-1 text-sm text-gray-500 dark:text-gray-400">You</div>
                  <div className="rounded-lg bg-indigo-500 px-6 py-3 text-white">
                    <div className="h-4 w-8 animate-pulse rounded bg-indigo-500" />
                  </div>
                </div>

                {/* Assistant Question */}
                <div className="flex max-w-3xl flex-col">
                  <div className="mb-1 ml-1 text-sm text-gray-500 dark:text-gray-400">Assistant</div>
                  <div className="rounded-lg bg-white px-6 py-4 shadow-sm dark:bg-gray-900">
                    <div className="h-4 w-[450px] animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                  </div>
                </div>

                {/* Loading Message */}
                <div className="flex max-w-3xl flex-col">
                  <div className="mb-1 ml-1 text-sm text-gray-500 dark:text-gray-400">Assistant</div>
                  <div className="rounded-lg bg-white p-4 shadow-sm dark:bg-gray-900">
                    <div className="flex gap-1">
                      <div className="h-2 w-2 animate-pulse rounded-full bg-gray-300 dark:bg-gray-600" />
                      <div className="animation-delay-200 h-2 w-2 animate-pulse rounded-full bg-gray-300 dark:bg-gray-600" />
                      <div className="animation-delay-400 h-2 w-2 animate-pulse rounded-full bg-gray-300 dark:bg-gray-600" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <div className="container mx-auto max-w-3xl">
              <div className="flex gap-3">
                <div className="h-12 flex-1 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
                <div className="h-12 w-12 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
