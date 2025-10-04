import { ArrowUp, Mic, Mic2, MicOff, X } from 'lucide-react'
import React, { useState } from 'react'
import { ConversationMode } from '../types'
import AudioVisualizer from './AudioVisualizer'

interface ControlsProps {
  verbose?: boolean
  isConnected: boolean
  isListening: boolean
  audioStream: MediaStream | null
  handleConnectClick: () => void
  handleMicToggleClick: () => void
  onPushToTalkStart: () => void
  onPushToTalkEnd: () => void
  onSelectMode: (mode: ConversationMode) => void
  selectedMode: ConversationMode
  onOpenChangeMode?: () => void
}

const Controls: React.FC<ControlsProps> = ({
  verbose = true,
  isConnected,
  isListening,
  audioStream,
  handleConnectClick,
  handleMicToggleClick,
  onPushToTalkStart,
  onPushToTalkEnd,
  onSelectMode,
  selectedMode: initialSelectedMode,
  onOpenChangeMode,
}) => {
  const [isPushToTalkActive, setIsPushToTalkActive] = useState(false)
  const [selectedMode, setSelectedMode] = useState<ConversationMode>(initialSelectedMode)

  const handleSelectMode = (mode: ConversationMode) => {
    setSelectedMode(mode)
    if (onSelectMode) {
      onSelectMode(mode)
    }
  }

  if (!isConnected) {
    return null
  }

  return (
    <div className="flex w-full items-center gap-2">
      <button
        type="button"
        onClick={handleMicToggleClick}
        className={`flex h-10 items-center gap-2 rounded-full border px-3.5 transition-colors ${
          isListening
            ? 'border-blue-300 bg-blue-100 text-blue-800'
            : 'border-gray-300 bg-gray-100 text-gray-800 hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 hover:dark:bg-gray-700'
        }`}
      >
        <AudioVisualizer audioStream={audioStream} isListening={isListening} />
        {isListening ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
      </button>

      {!isPushToTalkActive && (
        <button
          type="button"
          title="Start Push-to-Talk"
          onClick={() => {
            setIsPushToTalkActive(true)
            onPushToTalkStart()
            handleSelectMode(ConversationMode.PushToTalk)
          }}
          className="h-10 rounded-full border border-gray-300 bg-gray-100 px-3.5 text-sm text-gray-900 hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 hover:dark:bg-gray-700"
        >
          <Mic2 className="h-4 w-4" />
        </button>
      )}

      {isPushToTalkActive && (
        <button
          type="button"
          title="Send"
          onClick={() => {
            setIsPushToTalkActive(false)
            onPushToTalkEnd()
            handleSelectMode(ConversationMode.Conversation)
          }}
          className="h-10 rounded-full border border-blue-600 bg-blue-600 px-3.5 text-sm text-white"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      <div className="flex-1" />

      <button
        type="button"
        onClick={handleConnectClick}
        className="flex h-10 items-center gap-1 rounded-full bg-black px-3.5 text-sm text-white"
      >
        <X className="h-4 w-4" />
        {verbose && <span>Stop</span>}
      </button>
    </div>
  )
}

export default Controls
