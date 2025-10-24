'use client'
import React from 'react'

interface InputModalProps {
  title: string
  inputValue: string
  placeholder: string
  confirmText: string
  isConfirmDisabled?: boolean
  isLoading?: boolean
  onChange: (value: string) => void
  onConfirm: () => void
  onClose: () => void
}

export default function InputModal({
  title,
  inputValue,
  placeholder,
  confirmText,
  isConfirmDisabled = false,
  isLoading = false,
  onChange,
  onConfirm,
  onClose,
}: InputModalProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading || isConfirmDisabled) return
    onConfirm()
  }
  return (
    <div
      className="input-modal fixed inset-0 z-50 flex cursor-default items-center justify-center bg-black/30 backdrop-blur-sm"
      onClick={(e) => {
        e.stopPropagation()
        e.preventDefault()
        onClose()
      }}
    >
      <div
        className="w-full max-w-md rounded-lg bg-white p-6 dark:bg-gray-800"
        onClick={(e) => {
          e.stopPropagation()
          e.preventDefault()
        }}
      >
        <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">{title}</h2>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="mb-4 w-full rounded-lg border bg-white px-4 py-2 text-gray-900 placeholder-gray-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
          disabled={isLoading}
        />
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isConfirmDisabled || isLoading}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {isLoading ? `${confirmText}...` : confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
