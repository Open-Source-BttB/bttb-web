'use client'

import SpeechToText from '@/components/chat/voice/SpeechToText'
import { Volume1, Volume2, X } from 'lucide-react'
import { BaseModeProps } from '../types'

type Props = BaseModeProps & {
  speakBack: boolean // true -> speak AI response; false -> text only
}

export default function PushToTalk({
  conversationId,
  agentId,
  onSendText,
  assistantMessage,
  onOpenChangeMode,
  speakBack,
}: Props) {
  console.log('---- speakBack', speakBack)
  return (
    <div className="relative w-full overflow-hidden rounded-3xl bg-white px-2 pb-14 shadow-sm ring-1 ring-gray-200 @[480px]:px-3 dark:bg-[#303030] dark:ring-gray-700">
      {/* Bottom action bar */}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-2 @[480px]:p-2">
        <button
          type="button"
          onClick={onOpenChangeMode}
          className="h-10 rounded-full border border-gray-300 px-3.5 text-sm text-gray-900 hover:bg-gray-50 dark:border-gray-700 dark:text-white dark:hover:bg-gray-800"
        >
          Change
        </button>

        <SpeechToText
          conversationId={conversationId}
          agentId={agentId}
          toggleRecording={() => {}}
          onTranscriptionComplete={(transcription) => {
            if (transcription?.trim()) onSendText(transcription.trim())
          }}
          aiResponse={speakBack ? assistantMessage || undefined : undefined}
          onAiResponseProcessed={() => {}}
          isSoundEnabled={speakBack}
        >
          {({
            isRecording,
            isProcessing,
            isHoldMode,
            isPlayingResponse,
            isSoundEnabled,
            audioLevel,
            onMouseDown,
            onMouseUp,
            onClick,
            onTouchStart,
            onTouchEnd,
            cancelRecording,
          }) => {
            const baseClasses =
              'h-10 px-5 rounded-full text-sm font-medium flex items-center transition-colors relative select-none'
            const stateClass = isProcessing
              ? 'bg-blue-500 text-white'
              : isRecording
                ? isHoldMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-red-600 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            const label = isProcessing
              ? 'Processing…'
              : isRecording
                ? isHoldMode
                  ? 'Talk'
                  : 'Stop Talking'
                : 'Push To Talk'

            return (
              <button
                type="button"
                onMouseDown={onMouseDown}
                onMouseUp={onMouseUp}
                onClick={onClick}
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
                disabled={isProcessing}
                className={`${baseClasses} ${stateClass}`}
                style={{ minWidth: 170 }}
              >
                <span className="relative z-10 flex h-10 flex-1 items-center gap-2">
                  {/* Speak-back left icon + vertical pipe separator */}
                  {isSoundEnabled && (
                    <>
                      <span className="relative mr-1 flex items-center justify-center">
                        {isPlayingResponse ? (
                          <>
                            <style>
                              {`@keyframes volumePulse {
                                    0% { transform: scale(1); opacity: 1; }
                                    50% { transform: scale(1.25); opacity: 0.85; }
                                    100% { transform: scale(1); opacity: 1; }
                                  }`}
                            </style>
                            <Volume2
                              fill="currentColor"
                              className={`h-5 w-5 ${isProcessing ? 'text-white/80' : 'text-white'}`}
                              style={{
                                animation: 'volumePulse 1s cubic-bezier(0.4,0,0.2,1) infinite',
                                transition: 'transform 0.2s',
                              }}
                            />
                          </>
                        ) : (
                          <Volume1 className={`h-4 w-4 ${isProcessing ? 'text-white/80' : 'text-white'}`} />
                        )}
                      </span>
                      <span className="mx-1 w-px self-stretch bg-white/30" />
                    </>
                  )}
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
            )
          }}
        </SpeechToText>
      </div>
    </div>
  )
}
