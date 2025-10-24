import clsx from 'clsx'

// Banner Component for inline messages
interface BannerProps {
  message: string
  onClose?: () => void
  variant?: 'error' | 'warning' | 'success'
  className?: string
}

export function Banner({ message, onClose, variant = 'error', className }: BannerProps) {
  const variantStyles = {
    error: 'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200',
    warning:
      'border-yellow-200 bg-yellow-50 text-yellow-800 dark:border-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200',
    success:
      'border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-900/20 dark:text-green-200',
  }

  return (
    <div className={clsx('relative rounded-lg border p-3 text-sm', variantStyles[variant], className)}>
      <div className="flex items-start">
        <div className="pr-3">{message}</div>
        {onClose && (
          <button
            onClick={onClose}
            className="ring-offset-background focus:ring-ring flex-shrink-0 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-none"
            aria-label="Close error message"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
