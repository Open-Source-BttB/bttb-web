'use client'

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'

export interface FloatingTooltipProps {
  /** Element to place the tooltip under (horizontally centered). */
  anchorRef: RefObject<HTMLElement | null>
  /** When false, the tooltip is not rendered. */
  open: boolean
  children: ReactNode
  /** Pixels between the anchor bottom and the tooltip top. Default 8. */
  offsetPx?: number
  /**
   * Called when the pointer enters or leaves the portaled surface so callers can
   * keep `open` true while moving from the anchor onto the tooltip (e.g. delayed
   * hide + cancel on re-enter).
   */
  onPointerOnContent?: (hovering: boolean) => void
  /** Extra classes for the floating panel (layout, theme). */
  className?: string
  /**
   * Set false if the panel is the primary accessible description (rare); default
   * hides the portaled node from the accessibility tree when used with sr-only +
   * aria-describedby on the anchor.
   */
  ariaHidden?: boolean
  /** Animation duration in ms for fade/slide. Default 140. */
  animationMs?: number
}

const defaultPanelClass =
  'fixed z-[500] w-[min(18rem,calc(100vw-1.5rem))] -translate-x-1/2 rounded-md ' +
  'border border-slate-600 bg-slate-900 px-2.5 py-2 text-left text-[11px] ' +
  'leading-snug text-slate-100 shadow-lg ring-1 ring-black/20 ' +
  'dark:border-slate-600 dark:bg-slate-800 dark:ring-white/10'

/**
 * Renders children in a fixed layer under `document.body`, positioned below the
 * anchor and centered. Use when normal absolute tooltips are clipped by
 * overflow (e.g. side panels, scroll regions).
 */
export function FloatingTooltip({
  anchorRef,
  open,
  children,
  offsetPx = 8,
  onPointerOnContent,
  className = '',
  ariaHidden = true,
  animationMs = 140,
}: FloatingTooltipProps) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)
  const [shouldRender, setShouldRender] = useState(open)
  const [isVisible, setIsVisible] = useState(false)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useLayoutEffect(() => {
    if (!shouldRender || !anchorRef.current) {
      setPos(null)
      return
    }
    const el = anchorRef.current
    const update = () => {
      const r = el.getBoundingClientRect()
      setPos({ top: r.bottom + offsetPx, left: r.left + r.width / 2 })
    }
    update()
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [shouldRender, anchorRef, offsetPx])

  useEffect(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }

    if (open) {
      setShouldRender(true)
      const raf = requestAnimationFrame(() => {
        setIsVisible(true)
      })
      return () => cancelAnimationFrame(raf)
    }

    setIsVisible(false)
    hideTimerRef.current = setTimeout(() => {
      setShouldRender(false)
      hideTimerRef.current = null
    }, animationMs)
  }, [open, animationMs])

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current)
      }
    }
  }, [])

  if (typeof document === 'undefined' || !shouldRender || !pos) return null

  return createPortal(
    <div
      role="presentation"
      aria-hidden={ariaHidden ? true : undefined}
      className={[
        defaultPanelClass,
        'transition-all ease-out',
        isVisible
          ? 'translate-y-0 opacity-100'
          : '-translate-y-1 opacity-0 pointer-events-none',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        top: pos.top,
        left: pos.left,
        transitionDuration: `${animationMs}ms`,
      }}
      onPointerEnter={() => onPointerOnContent?.(true)}
      onPointerLeave={() => onPointerOnContent?.(false)}
    >
      {children}
    </div>,
    document.body
  )
}
