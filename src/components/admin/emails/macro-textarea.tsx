'use client'

import type { EmailMacro } from '@/lib/email/email-macros'
import { filterEmailMacros } from '@/lib/email/email-macros'
import { useVerticalFlipPlacement } from '@/hooks/use-vertical-flip-placement'
import { Textarea } from '@/ui-kit'
import clsx from 'clsx'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

interface MacroTextareaProps {
	value: string
	onChange: (next: string) => void
	rows?: number
	placeholder?: string
	disabled?: boolean
	describedById?: string
}

type MacroPickerState =
	| {
			isOpen: false
	  }
	| {
			isOpen: true
			triggerIndex: number
			query: string
			activeIndex: number
	  }

function isQueryChar(char: string): boolean {
	return /^[a-zA-Z0-9_]+$/.test(char)
}

function getQueryFromCaret(value: string, triggerIndex: number, caretIndex: number): string | null {
	if (caretIndex <= triggerIndex) return ''
	const raw = value.slice(triggerIndex + 1, caretIndex)
	if (raw.length === 0) return ''
	for (const ch of raw) {
		if (!isQueryChar(ch)) return null
	}
	return raw
}

function replaceRange(input: string, start: number, end: number, replacement: string): string {
	return `${input.slice(0, start)}${replacement}${input.slice(end)}`
}

function clamp(value: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, value))
}

export function MacroTextarea({
	value,
	onChange,
	rows,
	placeholder,
	disabled,
	describedById,
}: MacroTextareaProps) {
	const textareaRef = useRef<HTMLTextAreaElement | null>(null)
	const menuRef = useRef<HTMLDivElement | null>(null)
	const prevValueRef = useRef(value)
	const pendingCaretRef = useRef<number | null>(null)

	const [picker, setPicker] = useState<MacroPickerState>({ isOpen: false })
	const [menuPos, setMenuPos] = useState<{ left: number; top: number; width: number } | null>(null)

	const pickerPlacement = useVerticalFlipPlacement({
		anchorRef: textareaRef,
		contentRef: menuRef,
		isOpen: picker.isOpen,
	})

	const filteredMacros = useMemo(() => {
		if (!picker.isOpen) return [] as EmailMacro[]
		return filterEmailMacros(picker.query)
	}, [picker])

	useEffect(() => {
		prevValueRef.current = value
	}, [value])

	useLayoutEffect(() => {
		if (!picker.isOpen) {
			setMenuPos(null)
			return
		}

		function recompute() {
			const anchor = textareaRef.current
			const menu = menuRef.current
			if (!anchor || !menu) return

			const a = anchor.getBoundingClientRect()
			const m = menu.getBoundingClientRect()
			const gap = 8

			const desiredWidth = Math.min(512, a.width)
			const maxWidth = Math.min(desiredWidth, window.innerWidth - 16)
			const left = clamp(a.left, 8, window.innerWidth - 8 - maxWidth)

			const top =
				pickerPlacement === 'bottom'
					? clamp(a.bottom + gap, 8, window.innerHeight - 8 - m.height)
					: clamp(a.top - gap - m.height, 8, window.innerHeight - 8 - m.height)

			setMenuPos({ left, top, width: maxWidth })
		}

		recompute()
		window.addEventListener('resize', recompute)
		window.addEventListener('scroll', recompute, true)

		return () => {
			window.removeEventListener('resize', recompute)
			window.removeEventListener('scroll', recompute, true)
		}
	}, [picker.isOpen, pickerPlacement])

	useEffect(() => {
		const caret = pendingCaretRef.current
		if (caret === null) return
		pendingCaretRef.current = null

		requestAnimationFrame(() => {
			const el = textareaRef.current
			if (!el) return
			el.focus()
			el.setSelectionRange(caret, caret)
		})
	}, [value])

	function closePicker() {
		setPicker({ isOpen: false })
	}

	function openPicker(triggerIndex: number, query: string) {
		setPicker({
			isOpen: true,
			triggerIndex,
			query,
			activeIndex: 0,
		})
	}

	function commitMacro(macro: EmailMacro) {
		const el = textareaRef.current
		if (!el) return
		if (!picker.isOpen) return

		const caret = el.selectionStart ?? value.length
		const nextValue = replaceRange(value, picker.triggerIndex, caret, macro.token)
		onChange(nextValue)
		pendingCaretRef.current = picker.triggerIndex + macro.token.length
		closePicker()
	}

	function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
		if (!picker.isOpen) return

		if (e.key === 'Escape') {
			e.preventDefault()
			closePicker()
			return
		}

		if (e.key === 'ArrowDown') {
			e.preventDefault()
			setPicker((cur) => {
				if (!cur.isOpen) return cur
				const next = Math.min(cur.activeIndex + 1, Math.max(0, filteredMacros.length - 1))
				return { ...cur, activeIndex: next }
			})
			return
		}

		if (e.key === 'ArrowUp') {
			e.preventDefault()
			setPicker((cur) => {
				if (!cur.isOpen) return cur
				const next = Math.max(cur.activeIndex - 1, 0)
				return { ...cur, activeIndex: next }
			})
			return
		}

		if (e.key === 'Enter' || e.key === 'Tab') {
			const macro = filteredMacros[picker.activeIndex]
			if (!macro) return
			e.preventDefault()
			commitMacro(macro)
		}
	}

	function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
		const nextValue = e.target.value
		const caret = e.target.selectionStart ?? nextValue.length
		onChange(nextValue)

		const prevValue = prevValueRef.current
		const insertedOneChar = nextValue.length === prevValue.length + 1
		const justTypedAt = caret - 1
		const justTypedChar = justTypedAt >= 0 ? nextValue[justTypedAt] : ''

		if (insertedOneChar && justTypedChar === '@') {
			openPicker(justTypedAt, '')
			return
		}

		if (!picker.isOpen) return

		const query = getQueryFromCaret(nextValue, picker.triggerIndex, caret)
		if (query === null) {
			closePicker()
			return
		}

		setPicker((cur) => {
			if (!cur.isOpen) return cur
			const next = { ...cur, query }
			return next
		})
	}

	function handleBlur() {
		// Small delay allows click selection inside the menu.
		window.setTimeout(() => closePicker(), 120)
	}

	return (
		<div className="relative">
			<Textarea
				ref={textareaRef}
				value={value}
				onChange={handleChange}
				onKeyDown={handleKeyDown}
				onBlur={handleBlur}
				rows={rows}
				placeholder={placeholder}
				disabled={disabled}
				aria-describedby={describedById}
			/>

			{picker.isOpen && (
				createPortal(
					<div
						ref={menuRef}
						className={clsx(
							'fixed z-[100000] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900',
							!menuPos && 'opacity-0'
						)}
						style={menuPos ? { left: menuPos.left, top: menuPos.top, width: menuPos.width } : undefined}
						role="listbox"
					>
						<div className="border-b border-gray-100 px-3 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
							Type to filter macros. Press <kbd className="font-mono">↑</kbd>/<kbd className="font-mono">↓</kbd>{' '}
							then <kbd className="font-mono">Enter</kbd>.
						</div>
						<div className="max-h-64 overflow-y-auto py-1">
							{filteredMacros.length === 0 ? (
								<div className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">No macros found.</div>
							) : (
								filteredMacros.map((m, idx) => (
									<button
										key={m.id}
										type="button"
										onMouseDown={(ev) => {
											ev.preventDefault()
											commitMacro(m)
										}}
										className={clsx(
											'flex w-full items-start justify-between gap-3 px-3 py-2 text-left',
											idx === picker.activeIndex
												? 'bg-indigo-50 text-slate-900 dark:bg-indigo-950/40 dark:text-slate-100'
												: 'text-slate-900 hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800'
										)}
										role="option"
										aria-selected={idx === picker.activeIndex}
									>
										<div className="min-w-0">
											<div className="truncate text-sm font-medium">{m.label}</div>
											<div className="truncate text-xs text-slate-500 dark:text-slate-400">{m.description}</div>
										</div>
										<div className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
											{m.token}
										</div>
									</button>
								))
							)}
						</div>
					</div>,
					document.body
				)
			)}
		</div>
	)
}

