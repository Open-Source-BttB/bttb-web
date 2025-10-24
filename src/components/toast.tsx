'use client'

import clsx from 'clsx'
import { X } from 'lucide-react'
import React from 'react'

const ToastContext = React.createContext<{
  toasts: ToastProps[]
  addToast: (toast: Omit<ToastProps, 'id'>) => void
  removeToast: (id: string) => void
}>({
  toasts: [],
  addToast: () => {},
  removeToast: () => {},
})

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastProps[]>([])

  const addToast = React.useCallback((toast: Omit<ToastProps, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9)
    const newToast = { ...toast, id }
    setToasts((prev) => [...prev, newToast])

    // Auto remove after 5 seconds
    setTimeout(() => {
      removeToast(id)
    }, 3000)
  }, [])

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  return <ToastContext.Provider value={{ toasts, addToast, removeToast }}>{children}</ToastContext.Provider>
}

export function useToast() {
  const context = React.useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

export interface ToastProps {
  id: string
  title?: string
  description?: string
  variant?: 'default' | 'destructive'
}

const Toast = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { variant?: 'default' | 'destructive' }
>(({ className, variant = 'default', children, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={clsx(
        'group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all',
        'animate-in slide-in-from-bottom-5 fade-in duration-300',
        'animate-out slide-out-to-bottom-2 fade-out duration-200',
        variant === 'default' &&
          'border-gray-200 bg-white text-gray-950 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-50',
        variant === 'destructive' &&
          'border-red-500 bg-red-500 text-gray-50 dark:border-red-900 dark:bg-red-900 dark:text-gray-50',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
})
Toast.displayName = 'Toast'

const ToastClose = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => (
    <button
      ref={ref}
      className={clsx(
        'absolute top-2 right-2 rounded-md p-1 text-gray-950/50 opacity-0 transition-opacity group-hover:opacity-100 hover:text-gray-950 focus:opacity-100 focus:ring-2 focus:outline-none dark:text-gray-50/50 dark:hover:text-gray-50',
        className
      )}
      {...props}
    >
      <X className="h-4 w-4" />
    </button>
  )
)
ToastClose.displayName = 'ToastClose'

const ToastTitle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={clsx('text-sm font-semibold', className)} {...props} />
)
ToastTitle.displayName = 'ToastTitle'

const ToastDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={clsx('text-sm opacity-90', className)} {...props} />
)
ToastDescription.displayName = 'ToastDescription'

const ToastViewport = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { toasts } = useToast()
    const hasToasts = toasts.length > 0

    if (!hasToasts) return null

    return (
      <div
        ref={ref}
        className={clsx(
          'fixed right-0 bottom-0 z-[100] flex max-h-screen flex-col-reverse gap-2 p-4 outline-none',
          'sm:top-auto sm:right-4 sm:bottom-4 sm:max-w-[420px] sm:flex-col-reverse',
          'animate-in slide-in-from-bottom-2 fade-in duration-300',
          'animate-out slide-out-to-bottom-2 fade-out duration-200',
          className
        )}
        {...props}
      />
    )
  }
)
ToastViewport.displayName = 'ToastViewport'

export { Toast, ToastClose, ToastDescription, ToastTitle, ToastViewport }
