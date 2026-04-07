'use client'

import {
  cloneElement,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import { FloatingTooltip } from './floating-tooltip'

export interface FloatingTooltipTriggerProps {
  /** Tooltip content rendered in both sr-only and floating panel. */
  content: ReactNode
  /** Tooltip behavior can be switched on/off without unmounting the trigger. */
  enabled?: boolean
  /** Trigger element to wrap (button, icon, etc.). */
  children: ReactElement<any>
  /** Delay before showing tooltip. Default 0ms. */
  showDelayMs?: number
  /** Delay before hiding tooltip. Default 150ms. */
  hideDelayMs?: number
  /** Optional class on the wrapper span around the trigger. */
  wrapperClassName?: string
  /** Optional extra classes for the floating tooltip panel. */
  tooltipClassName?: string
}

/**
 * Reusable tooltip trigger wrapper with built-in hover/focus timing.
 * Keeps logic out of feature components and works in clipped layouts by using
 * the shared FloatingTooltip portal.
 */
export function FloatingTooltipTrigger({
  content,
  enabled = true,
  children,
  showDelayMs = 0,
  hideDelayMs = 150,
  wrapperClassName = 'inline-flex',
  tooltipClassName,
}: FloatingTooltipTriggerProps) {
  const anchorRef = useRef<HTMLSpanElement>(null)
  const describedById = useRef(
    `floating-tooltip-${Math.random().toString(36).slice(2, 10)}`
  )
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [open, setOpen] = useState(false)

  function clearTimers() {
    if (showTimerRef.current) {
      clearTimeout(showTimerRef.current)
      showTimerRef.current = null
    }
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
  }

  function showTooltip() {
    if (!enabled) return
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
    if (showDelayMs <= 0) {
      setOpen(true)
      return
    }
    if (showTimerRef.current) clearTimeout(showTimerRef.current)
    showTimerRef.current = setTimeout(() => {
      setOpen(true)
      showTimerRef.current = null
    }, showDelayMs)
  }

  function hideTooltip() {
    clearTimers()
    if (hideDelayMs <= 0) {
      setOpen(false)
      return
    }
    hideTimerRef.current = setTimeout(() => {
      setOpen(false)
      hideTimerRef.current = null
    }, hideDelayMs)
  }

  useEffect(() => {
    if (!enabled) setOpen(false)
  }, [enabled])

  useEffect(() => {
    return () => clearTimers()
  }, [])

  const childProps = children.props as Record<string, unknown>
  const existingDescribedBy =
    typeof childProps['aria-describedby'] === 'string'
      ? childProps['aria-describedby']
      : ''
  const describedBy = enabled
    ? [existingDescribedBy, describedById.current].filter(Boolean).join(' ')
    : existingDescribedBy || undefined

  return (
    <span
      ref={anchorRef}
      className={wrapperClassName}
      onPointerEnter={showTooltip}
      onPointerLeave={hideTooltip}
      onFocusCapture={showTooltip}
      onBlurCapture={(event: FocusEvent<HTMLSpanElement>) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
          return
        }
        hideTooltip()
      }}
    >
      {enabled && (
        <span id={describedById.current} className="sr-only">
          {content}
        </span>
      )}
      {cloneElement(children, {
        'aria-describedby': describedBy,
      })}
      {enabled && (
        <FloatingTooltip
          anchorRef={anchorRef}
          open={open}
          className={tooltipClassName}
          onPointerOnContent={(hovering) => {
            if (hovering) {
              showTooltip()
            } else {
              hideTooltip()
            }
          }}
        >
          {content}
        </FloatingTooltip>
      )}
    </span>
  )
}
