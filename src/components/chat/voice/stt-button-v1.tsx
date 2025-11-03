'use client'

import { Loader2, Mic, Radio, Volume2, VolumeX, X } from 'lucide-react'
import React from 'react'

export interface STTButtonV1Props {
  isRecording: boolean
  isProcessing: boolean
  isHoldMode: boolean
  isPlayingResponse: boolean
  audioLevel: number
  onMouseDown: (e: React.MouseEvent) => void
  onMouseUp: (e: React.MouseEvent) => void
  onClick: () => void
  onTouchStart: (e: React.TouchEvent) => void
  onTouchEnd: (e: React.TouchEvent) => void
  cancelRecording: () => void
  toggleSound?: () => void
  isSoundEnabled?: boolean
}

export default function STTButtonV1({
  isRecording,
  isProcessing,
  isHoldMode,
  isPlayingResponse,
  audioLevel,
  onMouseDown,
  onMouseUp,
  onClick,
  onTouchStart,
  onTouchEnd,
  cancelRecording,
  toggleSound,
  isSoundEnabled,
}: STTButtonV1Props) {
  // Colors: ready (green), recording (red), hold (blue w/ pulse), processing (blue)
  const micBgClass = isProcessing
    ? 'bg-blue-500 hover:bg-blue-600'
    : isRecording
      ? isHoldMode
        ? 'bg-blue-500 hover:bg-blue-600 animate-pulse'
        : 'bg-red-600 hover:bg-red-700'
      : 'bg-green-500 hover:bg-green-600'

  return (
    <div className="flex items-center gap-2">
      {/* Volume toggle to left of mic */}
      <button
        type="button"
        onClick={toggleSound}
        className={`flex h-6 w-6 items-center justify-center rounded-full ${
          isSoundEnabled ? 'bg-blue-500 text-white hover:bg-blue-600' : 'bg-gray-500 text-white hover:bg-gray-600'
        }`}
        aria-label={isSoundEnabled ? 'AI speak-back on' : 'AI speak-back off'}
      >
        {isSoundEnabled ? (
          <>
            <style>{`@keyframes mmVolumePulse{0%{transform:scale(1);opacity:1}50%{transform:scale(1.25);opacity:.9}100%{transform:scale(1);opacity:1}}`}</style>
            <Volume2
              className="h-3 w-3"
              style={{
                animation: isPlayingResponse ? 'mmVolumePulse 1s cubic-bezier(0.4,0,0.2,1) infinite' : undefined,
                transition: 'transform .2s',
              }}
            />
          </>
        ) : (
          <VolumeX className="h-3 w-3" />
        )}
      </button>

      {/* Mic button (icon-only PTT) */}
      <button
        type="button"
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
        onClick={onClick}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        disabled={isProcessing}
        className={`flex h-14 w-14 items-center justify-center rounded-full text-white ${micBgClass} relative select-none`}
        aria-label={
          isProcessing ? 'Processing' : isRecording ? (isHoldMode ? 'Hold to talk' : 'Recording') : 'Push to talk'
        }
      >
        {isProcessing ? (
          <Loader2 className="h-7 w-7 animate-spin" />
        ) : (
          <>
            <style>{`@keyframes mmMicPulse{0%{transform:scale(1)}50%{transform:scale(1.15)}100%{transform:scale(1)}}`}</style>
            <span
              className="inline-flex"
              style={{
                animation: isRecording ? 'mmMicPulse 0.9s ease-in-out infinite' : undefined,
                transformOrigin: 'center',
              }}
            >
              {isRecording || isHoldMode ? <Radio className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
            </span>
          </>
        )}
      </button>

      {/* Cancel recording */}
      {!isHoldMode && isRecording && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            cancelRecording()
          }}
          className="flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white hover:bg-red-700"
          aria-label="Cancel recording"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  )
}
