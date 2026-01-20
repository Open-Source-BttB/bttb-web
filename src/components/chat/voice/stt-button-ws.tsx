'use client'

import { STTConnectionStatus } from '@/hooks/use-speech-to-text-ws'
import { Mic } from 'lucide-react'

export interface STTButtonWSProps {
  status: STTConnectionStatus
  onClick: () => void
  disabled?: boolean
  className?: string
}

/**
 * Speech-to-text button with 3 visual states:
 * - Idle: Gray/white mic icon, no halo
 * - Recording: Blue mic with animated blue halo
 * - Reconnecting: Blue mic with orange/yellow warning halo
 */
export default function STTButtonWS({ status, onClick, disabled, className = '' }: STTButtonWSProps) {
  const isRecording = status === 'recording'
  const isReconnecting = status === 'reconnecting' || status === 'restarting'
  const isConnecting = status === 'connecting' || status === 'connected'
  const isActive = isRecording || isReconnecting || isConnecting

  // Button base styles
  const baseClasses =
    'relative flex h-14 w-14 items-center justify-center rounded-full transition-all duration-200 select-none focus:outline-none focus:ring-2 focus:ring-offset-2'

  // Icon color based on state
  const iconColorClass = isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-300'

  // Background based on state
  const bgClass = isActive
    ? 'bg-blue-50 dark:bg-blue-900/30'
    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700'

  // Focus ring color
  const focusRingClass = isActive ? 'focus:ring-blue-500' : 'focus:ring-slate-400'

  // Disabled styles
  const disabledClass = disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isConnecting}
      className={`${baseClasses} ${bgClass} ${focusRingClass} ${disabledClass} ${className}`}
      aria-label={
        isConnecting
          ? 'Connecting...'
          : isRecording
            ? 'Recording - Click to stop'
            : isReconnecting
              ? 'Reconnecting...'
              : 'Click to start recording'
      }
    >
      {/* Halo effect - only shown when recording or reconnecting */}
      {(isRecording || isReconnecting) && (
        <>
          {/* Outer animated halo */}
          <span
            className={`absolute inset-0 rounded-full ${
              isReconnecting ? 'bg-amber-400/30 dark:bg-amber-500/20' : 'bg-blue-400/30 dark:bg-blue-500/20'
            } animate-ping`}
            style={{ animationDuration: isReconnecting ? '1.5s' : '2s' }}
          />
          {/* Inner static halo */}
          <span
            className={`absolute inset-[-4px] rounded-full ${
              isReconnecting
                ? 'bg-gradient-to-r from-amber-400/40 to-orange-400/40 dark:from-amber-500/30 dark:to-orange-500/30'
                : 'bg-gradient-to-r from-blue-400/40 to-cyan-400/40 dark:from-blue-500/30 dark:to-cyan-500/30'
            }`}
            style={{
              animation: isRecording ? 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' : undefined,
            }}
          />
        </>
      )}

      {/* Connecting spinner */}
      {isConnecting && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="h-12 w-12 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
        </span>
      )}

      {/* Mic icon */}
      <Mic
        className={`relative z-10 h-7 w-7 ${iconColorClass} ${isRecording ? 'animate-pulse' : ''}`}
        style={{
          animationDuration: isRecording ? '1s' : undefined,
        }}
      />
    </button>
  )
}
