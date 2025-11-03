'use client'

import { X } from 'lucide-react'
import React from 'react'

export interface STTButtonV2Props {
  isRecording: boolean
  isProcessing: boolean
  isHoldMode: boolean
  audioLevel: number
  onMouseDown: (e: React.MouseEvent) => void
  onMouseUp: (e: React.MouseEvent) => void
  onClick: () => void
  onTouchStart: (e: React.TouchEvent) => void
  onTouchEnd: (e: React.TouchEvent) => void
  cancelRecording: () => void
  children?: React.ReactNode
}

export default function STTButtonV2(props: STTButtonV2Props) {
  const {
    isRecording,
    isProcessing,
    isHoldMode,
    audioLevel,
    onMouseDown,
    onMouseUp,
    onClick,
    onTouchStart,
    onTouchEnd,
    cancelRecording,
    children,
  } = props

  const baseClasses =
    'h-10 px-5 rounded-full text-sm font-medium flex items-center transition-colors relative select-none'
  const stateClass = isProcessing
    ? 'bg-blue-500 text-white'
    : isRecording
      ? isHoldMode
        ? 'bg-blue-600 text-white'
        : 'bg-red-600 text-white'
      : 'bg-green-500 hover:bg-green-600 text-white'
  const label = isProcessing ? 'Processing…' : isRecording ? (isHoldMode ? 'Talk' : 'Stop Talking') : 'Push To Talk'

  const rightClasses = children
    ? `h-10 px-5 text-sm flex items-center transition-colors relative select-none border border-gray-300 border-l-0 dark:border-gray-700 rounded-r-full rounded-l-none`
    : ''

  return (
    <>
      {children}

      <button
        type="button"
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
        onClick={onClick}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        disabled={isProcessing}
        className={`${baseClasses} ${stateClass} ${rightClasses}`}
        style={{ minWidth: 170 }}
      >
        <span className="relative z-10 flex h-10 flex-1 items-center gap-2">
          <span className="flex-1">{label}</span>
          {isRecording && audioLevel > 12 && (
            <>
              <style>{`@keyframes btnWave{0%,100%{transform:scaleY(0.3)}50%{transform:scaleY(1)}} @keyframes talkWave{0%,100%{transform:scale(1)}50%{transform:scale(1.3)}}`}</style>
              <span className="ml-1 flex h-4 items-end gap-0.5">
                {[1.6, 2.9, 3.3, 2.9, 1.6].map((factor, i) => (
                  <span
                    key={i}
                    className="w-0.5 rounded-full bg-white/90"
                    style={{
                      height: `${Math.max(2, Math.min(16, (audioLevel / 255) * 16 * factor))}px`,
                      animation: `btnWave ${0.45 + i * 0.05}s ease-in-out infinite`,
                    }}
                  />
                ))}
              </span>
            </>
          )}
          {!isHoldMode && isRecording && (
            <span
              onClick={(e) => {
                e.stopPropagation()
                cancelRecording()
              }}
              className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/30 hover:bg-white/50"
            >
              {' '}
              <X className="h-3 w-3" />{' '}
            </span>
          )}
        </span>
      </button>
    </>
  )
}
