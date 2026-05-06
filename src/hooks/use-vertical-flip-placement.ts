'use client'

import { useCallback, useLayoutEffect, useState, type RefObject } from 'react'

export type VerticalPlacement = 'bottom' | 'top'

const DEFAULT_ESTIMATED_HEIGHT = 280
const VIEWPORT_MARGIN = 8

function getOverflowAncestors(el: HTMLElement | null): HTMLElement[] {
	const out: HTMLElement[] = []
	let cur: HTMLElement | null = el
	while (cur && cur !== document.body) {
		const style = window.getComputedStyle(cur)
		const oy = style.overflowY
		if (oy === 'auto' || oy === 'scroll' || oy === 'overlay') {
			out.push(cur)
		}
		cur = cur.parentElement
	}
	return out
}

function getConstraintRects(anchorEl: HTMLElement): { top: number; bottom: number } {
	const scrollers = getOverflowAncestors(anchorEl)
	if (scrollers.length === 0) {
		return { top: VIEWPORT_MARGIN, bottom: window.innerHeight - VIEWPORT_MARGIN }
	}
	// Use the innermost scroll container that actually clips the anchor.
	const inner = scrollers[0]!
	const r = inner.getBoundingClientRect()
	return {
		top: r.top + VIEWPORT_MARGIN,
		bottom: r.bottom - VIEWPORT_MARGIN,
	}
}

/**
 * Chooses `top` vs `bottom` placement for a panel anchored to `anchorRef`,
 * flipping when there is not enough space below (same idea as Catalyst
 * DropdownMenu overflow handling).
 */
export function useVerticalFlipPlacement(options: {
	anchorRef: RefObject<HTMLElement | null>
	contentRef: RefObject<HTMLElement | null>
	isOpen: boolean
	/** Used before first paint when content height is unknown */
	fallbackContentHeight?: number
}): VerticalPlacement {
	const { anchorRef, contentRef, isOpen, fallbackContentHeight = DEFAULT_ESTIMATED_HEIGHT } = options
	const [placement, setPlacement] = useState<VerticalPlacement>('bottom')

	const recompute = useCallback(() => {
		const anchor = anchorRef.current
		if (!anchor) return

		const content = contentRef.current
		const contentHeight = content ? content.getBoundingClientRect().height : fallbackContentHeight
		const gap = 8
		const a = anchor.getBoundingClientRect()
		const { top: cTop, bottom: cBottom } = getConstraintRects(anchor)

		const spaceBelow = cBottom - a.bottom - gap
		const spaceAbove = a.top - cTop - gap

		const preferUp =
			spaceBelow < contentHeight && spaceAbove > spaceBelow && spaceAbove >= Math.min(contentHeight, 120)

		setPlacement(preferUp ? 'top' : 'bottom')
	}, [anchorRef, contentRef, fallbackContentHeight])

	useLayoutEffect(() => {
		if (!isOpen) return

		recompute()

		const anchor = anchorRef.current
		const scrollers = anchor ? getOverflowAncestors(anchor) : []

		const onScrollOrResize = () => recompute()
		window.addEventListener('resize', onScrollOrResize)
		for (const s of scrollers) {
			s.addEventListener('scroll', onScrollOrResize, { passive: true })
		}

		const ro =
			typeof ResizeObserver !== 'undefined'
				? new ResizeObserver(() => recompute())
				: null
		if (ro) {
			if (contentRef.current) ro.observe(contentRef.current)
			if (anchorRef.current) ro.observe(anchorRef.current)
		}

		return () => {
			window.removeEventListener('resize', onScrollOrResize)
			for (const s of scrollers) {
				s.removeEventListener('scroll', onScrollOrResize)
			}
			ro?.disconnect()
		}
	}, [isOpen, recompute, anchorRef, contentRef])

	return placement
}
