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
	const buttonRef = useRef<HTMLButtonElement>(null)
	const [menuPlacement, setMenuPlacement] = useState<'above' | 'below'>('below')
	const [menuOffset, setMenuOffset] = useState<number>(0)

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

	useEffect(() => {
		if (!open) return
		const btn = buttonRef.current
		if (!btn) return

		const rect = btn.getBoundingClientRect()
		const viewportH = window.innerHeight
		const margin = 12
		const estimatedMenuH = Math.min(22 * 16, Math.floor(viewportH * 0.55)) + 56

		const spaceBelow = viewportH - rect.bottom - margin
		const spaceAbove = rect.top - margin

		if (spaceBelow < estimatedMenuH && spaceAbove > spaceBelow) {
			setMenuPlacement('above')
			setMenuOffset(viewportH - rect.top + margin)
		} else {
			setMenuPlacement('below')
			setMenuOffset(rect.bottom + margin)
		}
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
		<div className="relative z-0" ref={ref}>
			<button
				ref={buttonRef}
				type="button"
				onClick={() => setOpen(!open)}
				aria-expanded={open}
				className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-indigo-500 dark:hover:bg-indigo-900/20 dark:hover:text-indigo-400"
			>
				<PlusIcon className="h-4 w-4" />
				Add Block
			</button>

			{open && (
				<>
					{/* Dimmed edge so the menu reads as floating above the body */}
					<div
						className="pointer-events-none absolute -inset-x-3 -top-2 -bottom-1 -z-10 rounded-2xl bg-gradient-to-b from-slate-200/40 to-transparent dark:from-slate-950/30"
						aria-hidden
					/>
					<div
						className="fixed left-1/2 z-[100] w-[min(calc(100vw-2rem),22rem)] -translate-x-1/2 overflow-hidden rounded-xl border-2 border-indigo-200/90 bg-white shadow-2xl shadow-indigo-950/20 ring-1 ring-black/5 backdrop-blur-sm dark:border-indigo-500/40 dark:bg-slate-800 dark:shadow-black/50 dark:ring-white/10"
						role="listbox"
						aria-label="Choose block type"
						style={menuPlacement === 'above' ? { bottom: menuOffset } : { top: menuOffset }}
					>
						<div className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50 to-white px-3 py-2.5 dark:border-indigo-900/50 dark:from-indigo-950/60 dark:to-slate-800">
							<p className="text-xs font-semibold text-indigo-800 dark:text-indigo-200">
								Add a block
							</p>
							<p className="text-[11px] text-slate-500 dark:text-slate-400">
								Pick a content type below
							</p>
						</div>
						<div className="max-h-[min(22rem,55vh)] overflow-y-auto">
							{/* Static blocks */}
							<div className="sticky top-0 z-[1] border-b border-gray-200 bg-slate-50/95 px-3 py-1.5 backdrop-blur-sm dark:border-slate-600 dark:bg-slate-900/95">
								<span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
									Content blocks
								</span>
							</div>
							{STATIC_BLOCKS.map((sb) => (
								<button
									key={sb.type}
									type="button"
									onClick={() => addStaticBlock(sb.type)}
									className="flex w-full items-center gap-3 border-b border-gray-100 px-3 py-2.5 text-left transition-colors last:border-b-0 hover:bg-indigo-50/80 dark:border-slate-700/80 dark:hover:bg-indigo-950/40"
								>
									<div>
										<p className="text-sm font-medium text-slate-900 dark:text-slate-100">{sb.label}</p>
										<p className="text-xs text-slate-500 dark:text-slate-400">{sb.description}</p>
									</div>
								</button>
							))}

							{/* Predefined blocks */}
							<div className="sticky top-0 z-[1] border-b border-t border-gray-200 bg-violet-50/95 px-3 py-1.5 backdrop-blur-sm dark:border-slate-600 dark:bg-violet-950/40">
								<span className="text-[10px] font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-300">
									Dynamic / personalized
								</span>
							</div>
							{PREDEFINED_BLOCK_TEMPLATES.map((pt) => (
								<button
									key={pt.templateKey}
									type="button"
									onClick={() => addPredefinedBlock(pt.templateKey)}
									className="flex w-full items-center gap-3 border-b border-gray-100 px-3 py-2.5 text-left transition-colors last:border-b-0 hover:bg-violet-50/90 dark:border-slate-700/80 dark:hover:bg-violet-950/35"
								>
									<SparklesIcon className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
									<div>
										<p className="text-sm font-medium text-slate-900 dark:text-slate-100">{pt.label}</p>
										<p className="text-xs text-slate-500 dark:text-slate-400">{pt.description}</p>
									</div>
								</button>
							))}
						</div>
					</div>
				</>
			)}
		</div>
	)
}
