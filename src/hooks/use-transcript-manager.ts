'use client'

import { useCallback, useMemo, useRef, useState } from 'react'

const STABILITY_THRESHOLD = 0.7

export interface UseTranscriptManagerReturn {
  /** The combined transcript text (finalText + pendingText + afterCaretText) */
  combinedTranscript: string
  /** The final confirmed text before caret */
  finalText: string
  /** The pending (interim) text */
  pendingText: string
  /** Whether there is pending (non-final) text */
  hasPendingText: boolean
  /** Append a final segment to the transcript */
  appendFinalSegment: (text: string) => void
  /** Update the pending (interim) segment */
  updatePendingSegment: (text: string, stability?: number) => void
  /** Clear all transcript state */
  clearTranscript: () => void
  /** Set the full transcript value (for manual editing) */
  setTranscript: (value: string, caretPosition?: number) => void
  /** Handle textarea selection change for caret tracking */
  handleTextareaSelect: (event: React.SyntheticEvent<HTMLTextAreaElement>) => void
  /** Handle textarea change for manual editing */
  handleTextareaChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void
  /** Ref to the text before caret (for components that need it) */
  textBeforeCaretRef: React.MutableRefObject<string>
  /** Ref to the text after caret */
  textAfterCaretRef: React.MutableRefObject<string>
  /** Get the current caret position */
  getCaretPosition: () => number
}

export function useTranscriptManager(): UseTranscriptManagerReturn {
  const [finalText, setFinalText] = useState('')
  const [pendingText, setPendingText] = useState('')

  const textBeforeCaretRef = useRef('')
  const textAfterCaretRef = useRef('')

  const getCommonPrefixLength = (a: string, b: string) => {
    const limit = Math.min(a.length, b.length)
    let i = 0
    while (i < limit && a[i] === b[i]) {
      i += 1
    }
    return i
  }

  const appendFinalSegment = useCallback((text: string) => {
    const normalized = (text || '').trim()
    if (!normalized) return

    const current = textBeforeCaretRef.current
    let addition = normalized

    if (current) {
      if (normalized.startsWith(current)) {
        addition = normalized.slice(current.length).trimStart()
      } else if (current.startsWith(normalized)) {
        addition = ''
      } else {
        const prefixLen = getCommonPrefixLength(normalized, current)
        addition = normalized.slice(prefixLen).trimStart()
      }
    }

    const next = addition
      ? [current, addition].filter(Boolean).join(current && addition ? ' ' : ' ')
      : current || normalized

    textBeforeCaretRef.current = next
    setFinalText(next)
    setPendingText('')
  }, [])

  const updatePendingSegment = useCallback((text: string, stability?: number) => {
    if (typeof stability === 'number' && stability < STABILITY_THRESHOLD) {
      return
    }

    const normalized = (text || '').trim()
    if (!normalized) return

    const confirmed = textBeforeCaretRef.current

    if (!confirmed) {
      setPendingText(normalized)
      return
    }

    if (normalized.startsWith(confirmed)) {
      setPendingText(normalized.slice(confirmed.length).trimStart())
      return
    }

    const prefixLen = getCommonPrefixLength(normalized, confirmed)
    const remainder = normalized.slice(prefixLen).trimStart()
    setPendingText(remainder)
  }, [])

  const clearTranscript = useCallback(() => {
    textBeforeCaretRef.current = ''
    textAfterCaretRef.current = ''
    setFinalText('')
    setPendingText('')
  }, [])

  const setTranscript = useCallback((value: string, caretPosition?: number) => {
    const caret = caretPosition ?? value.length
    textBeforeCaretRef.current = value.slice(0, caret)
    textAfterCaretRef.current = value.slice(caret)
    setFinalText(textBeforeCaretRef.current)
    setPendingText('')
  }, [])

  const handleTextareaSelect = useCallback((event: React.SyntheticEvent<HTMLTextAreaElement>) => {
    const value = event.currentTarget.value
    const caret = event.currentTarget.selectionStart ?? value.length

    textBeforeCaretRef.current = value.slice(0, caret)
    textAfterCaretRef.current = value.slice(caret)
  }, [])

  const handleTextareaChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = event.target.value
    const caret = event.target.selectionStart ?? value.length
    textBeforeCaretRef.current = value.slice(0, caret)
    textAfterCaretRef.current = value.slice(caret)

    setFinalText(textBeforeCaretRef.current)
    setPendingText('')

    // Preserve caret position
    requestAnimationFrame(() => {
      event.target.selectionStart = caret
      event.target.selectionEnd = caret
    })
  }, [])

  const getCaretPosition = useCallback(() => {
    return (textBeforeCaretRef.current + pendingText).length
  }, [pendingText])

  const combinedTranscript = useMemo(() => {
    // When there's pending text (active transcription), add space between parts
    if (pendingText) {
      // Add space before pending text only if there's text before it and it doesn't end with space
      const before = textBeforeCaretRef.current
      const needsSpaceBefore = before && !before.endsWith(' ') && !pendingText.startsWith(' ')
      const needsSpaceAfter =
        textAfterCaretRef.current && !pendingText.endsWith(' ') && !textAfterCaretRef.current.startsWith(' ')

      return (
        before + (needsSpaceBefore ? ' ' : '') + pendingText + (needsSpaceAfter ? ' ' : '') + textAfterCaretRef.current
      )
    }

    // No pending text - just concatenate without adding spaces (caret tracking only)
    return textBeforeCaretRef.current + textAfterCaretRef.current
  }, [finalText, pendingText])

  return {
    combinedTranscript,
    finalText,
    pendingText,
    hasPendingText: !!pendingText.trim(),
    appendFinalSegment,
    updatePendingSegment,
    clearTranscript,
    setTranscript,
    handleTextareaSelect,
    handleTextareaChange,
    textBeforeCaretRef,
    textAfterCaretRef,
    getCaretPosition,
  }
}
