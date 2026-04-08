'use client'

import type { LinkBlock } from '@/lib/api/email-types'

interface LinkBlockEditorProps {
	block: LinkBlock
	onChange: (block: LinkBlock) => void
}

export function LinkBlockEditor({ block, onChange }: LinkBlockEditorProps) {
	return (
		<div className="space-y-2">
			<div>
				<label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
					Display label
				</label>
				<input
					value={block.label}
					onChange={(e) => onChange({ ...block, label: e.target.value })}
					placeholder="e.g. Get Started"
					className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
				/>
			</div>
			<div>
				<label className="block text-xs font-medium text-slate-600 dark:text-slate-400">URL</label>
				<input
					value={block.url}
					onChange={(e) => onChange({ ...block, url: e.target.value })}
					placeholder="https://…"
					type="url"
					className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
				/>
			</div>
		</div>
	)
}
