'use client'

import type { TextBlock } from '@/lib/api/email-types'

interface TextBlockEditorProps {
	block: TextBlock
	onChange: (block: TextBlock) => void
}

export function TextBlockEditor({ block, onChange }: TextBlockEditorProps) {
	return (
		<textarea
			value={block.content}
			onChange={(e) => onChange({ ...block, content: e.target.value })}
			rows={3}
			placeholder="Enter text content…"
			className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
		/>
	)
}
