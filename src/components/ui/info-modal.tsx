import React from 'react'

interface InfoModalProps {
  isOpen: boolean
  title: string
  description: string
  checkboxLabel: string
  confirmText?: string
  optOutChecked: boolean
  onOptOutChange: (checked: boolean) => void
  onConfirm?: () => void
  onClose: () => void
}

export default function InfoModal({
  isOpen,
  title,
  description,
  checkboxLabel,
  confirmText,
  optOutChecked,
  onOptOutChange,
  onConfirm,
  onClose,
}: InfoModalProps) {
  if (!isOpen) return null

  const handleConfirm = () => {
    if (onConfirm) onConfirm()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-lg border border-gray-200 bg-slate-50 p-5 text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-base font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-2 py-1 text-sm text-slate-500 hover:text-slate-700 dark:text-slate-300 dark:hover:text-slate-100"
            aria-label="Close"
          >
            X
          </button>
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input
            type="checkbox"
            checked={optOutChecked}
            onChange={(event) => onOptOutChange(event.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-900"
          />
          {checkboxLabel}
        </label>

        <div className="mt-5 flex items-center justify-end gap-2">
          {onConfirm && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-900 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600"
            >
              Not now
            </button>
          )}
          <button
            type="button"
            onClick={onConfirm ? handleConfirm : onClose}
            className="rounded-md bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            {confirmText ?? 'Got it'}
          </button>
        </div>
      </div>
    </div>
  )
}
