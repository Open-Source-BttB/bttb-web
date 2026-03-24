'use client'

import SpeechToText from '@/components/chat/voice/SpeechToText'
import SpokenResponsePlayer, { SpokenResponsePlayerHandle } from '@/components/chat/voice/SpokenResponsePlayer'
import STTButtonV2 from '@/components/chat/voice/stt-button-v2'
import useConversationStore from '@/stores/useConversationStore'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BaseModeProps } from '../types'
import PlayPauseButton from '../voice/play-pause-button'

type Props = BaseModeProps & {
  speakBack: boolean // true -> speak AI response; false -> text only
}

export default function PushToTalk({ conversationId, agentId, onSendText, onOpenChangeMode, speakBack }: Props) {
  const { upsertStreamingUserMessage, clearStreamingUserMessageIfEmpty, setSpokenPlayerRef, setSpeakBackEnabled } =
    useConversationStore()
  const userAccumRef = useRef<string>('')
  const spokenRef = useRef<SpokenResponsePlayerHandle | null>(null)
  const [_, setIsVoicePlaying] = useState(false)

  useEffect(() => {
    setSpokenPlayerRef(spokenRef as unknown as React.RefObject<SpokenResponsePlayerHandle>)
    setSpeakBackEnabled(speakBack)
    return () => setSpokenPlayerRef(null)
  }, [setSpokenPlayerRef, speakBack])

  const onTranscriptionDelta = useCallback(
    (delta: string) => {
      if (!delta) return
      userAccumRef.current += delta
      upsertStreamingUserMessage(userAccumRef.current)
    },
    [upsertStreamingUserMessage]
  )

  const onTranscriptionDone = useCallback(
    (finalText: string) => {
      const text = (finalText || userAccumRef.current || '').trim()
      if (text) {
        upsertStreamingUserMessage(text)
        onSendText(text, true)
      } else {
        clearStreamingUserMessageIfEmpty()
      }
      userAccumRef.current = ''
    },
    [upsertStreamingUserMessage, onSendText, clearStreamingUserMessageIfEmpty]
  )

  const onTranscriptionError = useCallback(
    (_err: string) => {
      // On error, clear empty streaming bubble if present
      userAccumRef.current = ''
      clearStreamingUserMessageIfEmpty()
    },
    [clearStreamingUserMessageIfEmpty]
  )

  return (
    <div className="relative w-full overflow-hidden rounded-3xl bg-white px-2 pb-14 shadow-sm ring-1 ring-gray-200 @[480px]:px-3 dark:bg-[#303030] dark:ring-gray-700">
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
          onTranscriptionDelta={onTranscriptionDelta}
          onTranscriptionDone={onTranscriptionDone}
          onTranscriptionError={onTranscriptionError}
          isSoundEnabled={speakBack}
        >
          {(args) => (
            <div className="flex items-center">
              <STTButtonV2
                {...args}
                onMouseDown={(e) => {
                  if (speakBack) spokenRef.current?.stopSpeaking()
                  args.onMouseDown(e)
                }}
                onTouchStart={(e) => {
                  if (speakBack) spokenRef.current?.stopSpeaking()
                  args.onTouchStart(e)
                }}
              >
                {speakBack && (
                  <PlayPauseButton
                    onTogglePlayPause={(pause) =>
                      pause ? spokenRef.current?.pauseSpeaking() : spokenRef.current?.resumeSpeaking()
                    }
                  />
                )}
              </STTButtonV2>
            </div>
          )}
        </SpeechToText>
        {speakBack && (
          <SpokenResponsePlayer agentId={agentId} ref={spokenRef} onPlayingChange={setIsVoicePlaying} />
        )}
      </div>
    </div>
  )
}
