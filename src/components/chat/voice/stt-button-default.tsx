'use client'

import { Loader2, Mic, MicOff, Radio } from 'lucide-react'
import React from 'react'

export interface STTButtonDefaultProps {
  isRecording: boolean
  isProcessing: boolean
  isHoldMode: boolean
  audioLevel: number
  onMouseDown: (e: React.MouseEvent) => void
  onMouseUp: (e: React.MouseEvent) => void
  onClick: () => void
  onTouchStart: (e: React.TouchEvent) => void
  onTouchEnd: (e: React.TouchEvent) => void
}

export default function STTButtonDefault(props: STTButtonDefaultProps) {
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
  } = props

  return (
    <button
      type="button"
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      onClick={onClick}
      onContextMenu={(e) => {
        e.preventDefault()
        e.stopPropagation()
      }}
      onDragStart={(e) => {
        e.preventDefault()
        e.stopPropagation()
      }}
      draggable={false}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
      disabled={isProcessing}
      className={`flex h-10 w-10 flex-shrink-0 items-center justify-center ${
        isProcessing
          ? 'bg-blue-500 hover:bg-blue-600'
          : isRecording
            ? isHoldMode
              ? 'animate-pulse bg-blue-500 hover:bg-blue-600'
              : 'bg-red-500 hover:bg-red-600'
            : 'bg-blue-500 hover:bg-blue-600'
      } relative touch-manipulation rounded-full text-white transition-all duration-200 select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50`}
      style={{ touchAction: 'manipulation' }}
    >
      {isProcessing ? (
        <Loader2 className="pointer-events-none h-5 w-5 animate-spin" />
      ) : isRecording ? (
        isHoldMode ? (
          <Radio className="pointer-events-none h-5 w-5 animate-pulse" />
        ) : (
          <MicOff className="pointer-events-none h-5 w-5" />
        )
      ) : (
        <Mic className="pointer-events-none h-5 w-5" />
      )}

      {isRecording && (
        <div className="pointer-events-none absolute inset-0 rounded-full">
          <div
            className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-blue-400"
            style={{ opacity: audioLevel / 255, animationDuration: '1s', animationIterationCount: 'infinite' }}
          />
        </div>
      )}
    </button>
  )
}
