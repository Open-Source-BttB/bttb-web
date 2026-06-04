import ConversationMode from './modes/ConversationMode'
import MultiMode from './modes/MultiMode'
import PushToTalkMode from './modes/PushToTalkMode'
import TextMode from './modes/TextMode'
import XMode from './modes/XMode'
import UnifiedSingleMode from './modes/unified-single-mode'
import type { PublicTrialLimitError } from '@/lib/api/public.api'
import XAiMode from './modes/xai-mode'
import { ChatMode } from './types'

interface Props {
  mode: ChatMode
  conversationId: string
  agentId: string
  isPublicChat?: boolean
  onTrialLimitReached?: (error: PublicTrialLimitError) => void
  publicTrialLimitMessage?: string | null
  onSendText: (text: string) => void
  appendToUserMessages: (text: string) => void
  saveVoiceChatMessage: (text: string, role: 'user' | 'assistant') => void
  onOpenChangeMode: () => void
}
export default function ModeUI({
  mode,
  conversationId,
  agentId,
  isPublicChat,
  onTrialLimitReached,
  publicTrialLimitMessage,
  onSendText,
  appendToUserMessages,
  saveVoiceChatMessage,
  onOpenChangeMode,
}: Props) {
  switch (mode) {
    case ChatMode.Conversation:
      return (
        <ConversationMode
          conversationId={conversationId}
          agentId={agentId}
          autoStartSession={true}
          onSendText={onSendText}
          appendToUserMessages={appendToUserMessages}
          saveVoiceChatMessage={saveVoiceChatMessage}
          onOpenChangeMode={onOpenChangeMode}
        />
      )
    case ChatMode.PushToTalk:
      return (
        <PushToTalkMode
          conversationId={conversationId}
          agentId={agentId}
          onSendText={onSendText}
          speakBack={true}
          onOpenChangeMode={onOpenChangeMode}
        />
      )
    case ChatMode.PushToTalkToText:
      return (
        <PushToTalkMode
          conversationId={conversationId}
          agentId={agentId}
          onSendText={onSendText}
          speakBack={false}
          onOpenChangeMode={onOpenChangeMode}
        />
      )
    case ChatMode.MultiMode:
      return (
        <MultiMode
          conversationId={conversationId}
          agentId={agentId}
          onSendText={onSendText}
          appendToUserMessages={appendToUserMessages}
          saveVoiceChatMessage={saveVoiceChatMessage}
          onOpenChangeMode={onOpenChangeMode}
        />
      )
    case ChatMode.XMode:
      return (
        <XMode
          conversationId={conversationId}
          agentId={agentId}
          onSendText={onSendText}
          onOpenChangeMode={onOpenChangeMode}
        />
      )
    case ChatMode.Single:
      return (
        <UnifiedSingleMode
          conversationId={conversationId}
          agentId={agentId}
          onSendText={onSendText}
          appendToUserMessages={appendToUserMessages}
          saveVoiceChatMessage={saveVoiceChatMessage}
          onOpenChangeMode={onOpenChangeMode}
        />
      )
    case ChatMode.XAiMode:
      return (
        <XAiMode
          conversationId={conversationId}
          agentId={agentId}
          isPublicChat={isPublicChat}
          onTrialLimitReached={onTrialLimitReached}
          publicTrialLimitMessage={publicTrialLimitMessage}
          onSendText={onSendText}
          appendToUserMessages={appendToUserMessages}
          saveVoiceChatMessage={saveVoiceChatMessage}
          onOpenChangeMode={onOpenChangeMode}
        />
      )
    default:
      return (
        <TextMode
          conversationId={conversationId}
          agentId={agentId}
          onSendText={onSendText}
          onOpenChangeMode={onOpenChangeMode}
        />
      )
  }
}
