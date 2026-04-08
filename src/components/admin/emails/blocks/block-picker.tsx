'use client'

import type { EmailBlock } from '@/lib/api/email-types'
import { PREDEFINED_BLOCK_TEMPLATES } from '@/lib/api/email-types'
import { PlusIcon, SparklesIcon } from '@heroicons/react/16/solid'
import { useState, useRef, useEffect } from 'react'

interface BlockPickerProps {
	onAdd: (block: EmailBlock) => void
}

let blockIdCounter = Date.now()
function nextBlockId(): string {
	return `blk_${++blockIdCounter}`
}

const STATIC_BLOCKS = [
	{ type: 'text' as const, label: 'Text', description: 'Plain text paragraph' },
	{ type: 'link' as const, label: 'Link', description: 'Clickable URL with label' },
	{ type: 'image' as const, label: 'Image', description: 'Image with optional link-through' },
]

export function BlockPicker({ onAdd }: BlockPickerProps) {
	const [open, setOpen] = useState(false)
	const ref = useRef<HTMLDivElement>(null)

	useEffect(() => {
		function handleClickOutside(e: MouseEvent) {
			if (ref.current && !ref.current.contains(e.target as Node)) {
				setOpen(false)
			}
		}
		if (open) {
			document.addEventListener('mousedown', handleClickOutside)
		}
		return () => document.removeEventListener('mousedown', handleClickOutside)
	}, [open])

	function addStaticBlock(type: 'text' | 'link' | 'image') {
		const id = nextBlockId()
		let block: EmailBlock
		switch (type) {
			case 'text':
				block = { type: 'text', id, content: '' }
				break
			case 'link':
				block = { type: 'link', id, url: '', label: '' }
				break
			case 'image':
				block = { type: 'image', id, src: '' }
				break
		}
		onAdd(block)
		setOpen(false)
	}

	function addPredefinedBlock(templateKey: string) {
		onAdd({ type: 'predefined', id: nextBlockId(), templateKey })
		setOpen(false)
	}

	return (
		<div className="relative" ref={ref}>
			<button
				type="button"
				onClick={() => setOpen(!open)}
				className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-indigo-500 dark:hover:bg-indigo-900/20 dark:hover:text-indigo-400"
			>
				<PlusIcon className="h-4 w-4" />
				Add Block
			</button>

			{open && (
				<div className="absolute left-0 right-0 top-full z-10 mt-1 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800">
					{/* Static blocks */}
					<div className="border-b border-gray-200 px-3 py-2 dark:border-slate-700">
						<span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
							Content Blocks
						</span>
					</div>
					{STATIC_BLOCKS.map((sb) => (
						<button
							key={sb.type}
							type="button"
							onClick={() => addStaticBlock(sb.type)}
							className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
						>
							<div>
								<p className="text-sm font-medium text-slate-900 dark:text-slate-100">{sb.label}</p>
								<p className="text-xs text-slate-500 dark:text-slate-400">{sb.description}</p>
							</div>
						</button>
					))}

					{/* Predefined blocks */}
					<div className="border-b border-t border-gray-200 px-3 py-2 dark:border-slate-700">
						<span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
							Dynamic / Personalized
						</span>
					</div>
					{PREDEFINED_BLOCK_TEMPLATES.map((pt) => (
						<button
							key={pt.templateKey}
							type="button"
							onClick={() => addPredefinedBlock(pt.templateKey)}
							className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
						>
							<SparklesIcon className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
							<div>
								<p className="text-sm font-medium text-slate-900 dark:text-slate-100">{pt.label}</p>
								<p className="text-xs text-slate-500 dark:text-slate-400">{pt.description}</p>
							</div>
						</button>
					))}
				</div>
			)}
		</div>
	)
}
