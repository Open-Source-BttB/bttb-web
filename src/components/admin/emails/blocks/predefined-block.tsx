'use client'

import type { PredefinedBlock } from '@/lib/api/email-types'
import { PREDEFINED_BLOCK_TEMPLATES } from '@/lib/api/email-types'
import { SparklesIcon } from '@heroicons/react/16/solid'

interface PredefinedBlockDisplayProps {
	block: PredefinedBlock
}

const UNIMPLEMENTED_TEMPLATE_KEYS = new Set([
	'recommended-content',
	'daily-inspiration',
	'workout-reminder',
])

export function PredefinedBlockDisplay({ block }: PredefinedBlockDisplayProps) {
	const template = PREDEFINED_BLOCK_TEMPLATES.find((t) => t.templateKey === block.templateKey)
	const isUnimplemented = UNIMPLEMENTED_TEMPLATE_KEYS.has(block.templateKey)

	return (
		<div className="flex items-start gap-3 rounded-md border border-indigo-200 bg-indigo-50 px-3 py-2.5 dark:border-indigo-800/50 dark:bg-indigo-900/20">
			<SparklesIcon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
			<div>
				<p className="text-sm font-medium text-indigo-900 dark:text-indigo-200">
					{template?.label ?? block.templateKey}
				</p>
				<p className="mt-0.5 text-xs text-indigo-600 dark:text-indigo-400">
					{template?.description ?? 'Personalized per user at send time'}
				</p>
				{isUnimplemented && (
					<p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-300">
						Not implemented yet.
					</p>
				)}
			</div>
		</div>
	)
}
