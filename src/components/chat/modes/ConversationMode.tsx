'use client'

import VoiceSession from '@/components/chat/voice/VoiceSession'
import { BaseModeProps } from '../types'

export default function ConversationMode({
  conversationId,
  agentId,
  autoStartSession,
  appendToUserMessages,
  saveVoiceChatMessage,
  onOpenChangeMode,
}: BaseModeProps & { autoStartSession: boolean }) {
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

        <VoiceSession
          verbose={true}
          autoStartSession={autoStartSession}
          conversationId={conversationId}
          agentId={agentId}
          appendToUserMessages={appendToUserMessages}
          saveVoiceChatMessage={saveVoiceChatMessage}
        />
      </div>
    </div>
  )
}
