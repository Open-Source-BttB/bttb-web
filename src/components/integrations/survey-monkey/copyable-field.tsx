'use client'

import { DocumentDuplicateIcon } from '@heroicons/react/24/outline'
import { useCallback, useState } from 'react'

interface Props {
  label: string
  value: string
}

export function CopyableField({ label, value }: Props) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }, [value])

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</label>
      <div className="flex items-center gap-2 rounded-md border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <input
          type="text"
          readOnly
          value={value}
          className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-sm text-slate-900 outline-none dark:text-slate-100"
          aria-label={label}
        />
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 rounded p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          aria-label={copied ? 'Copied' : 'Copy'}
          title={copied ? 'Copied' : 'Copy to clipboard'}
        >
          <DocumentDuplicateIcon className="h-5 w-5" aria-hidden />
          {copied && (
            <span className="sr-only" role="status">
              Copied
            </span>
          )}
        </button>
      </div>
    </div>
  )
}
