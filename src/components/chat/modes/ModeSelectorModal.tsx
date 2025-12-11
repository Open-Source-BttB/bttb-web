'use client'

import { hasMinRole, UserRole } from '@/lib/utils/access-control'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ChatMode, ChatModeLabels } from '../types'

const modes = [
  {
    mode: ChatMode.Conversation,
    description:
      'This mode allows you to naturally speak to the AI and it will speak back to you and read material directly to you. Natural, free-flowing conversation with speech and interruption.',
  },
  {
    mode: ChatMode.Single,
    description:
      'One unified layout for conversation, read-to-me, mic, and send in fixed positions with desktop and mobile variants.',
    requiresRole: 'developer' as UserRole,
  },
  {
    mode: ChatMode.XAiMode,
    description:
      'Modern unified layout with conversation, read-to-me, mic, and send controls. Optimized for both desktop and mobile.',
  },
  {
    mode: ChatMode.PushToTalk,
    description:
      'In this mode you will push a talk button to start talking, and push the button again when you are done. After you are done the AI will speak back to you and read material directly to you.',
  },
  {
    mode: ChatMode.Text,
    description: 'In this mode you will type your messages and receive text replies.',
  },
  {
    mode: ChatMode.PushToTalkToText,
    description:
      'This is an advanced and unique mode. You as the user will push to talk and the AI will answer in text only. Generally more useful for complex slower paced conversations.',
  },
  {
    mode: ChatMode.MultiMode,
    description:
      'Multi-Mode combines all possible functions as a series of always-visible buttons on screen.  This allow you to create any combination of functions on the fly.',
  },
]

type ModeSelectorModalProps = {
  isOpen: boolean
  mode?: ChatMode
  onClose: () => void
  onSelect: (mode: ChatMode) => void
  userRole?: UserRole | null
}

export default function ModeSelectorModal({
  isOpen,
  mode: modeFomProps = ChatMode.Text,
  onClose,
  onSelect,
  userRole,
}: ModeSelectorModalProps) {
  const [selected, setSelected] = useState<ChatMode>(modeFomProps)

  useEffect(() => {
    setSelected(modeFomProps)
  }, [modeFomProps])

  // Filter modes based on user role
  const availableModes = modes.filter((modeConfig) => {
    if (modeConfig.requiresRole) {
      return hasMinRole(userRole, modeConfig.requiresRole)
    }
    return true
  })

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900">
        <div className="flex flex-shrink-0 items-start justify-between gap-4 px-6 pt-6 pb-2">
          <h2 className="pr-2 text-lg font-semibold text-gray-900 dark:text-white">
            Please choose how you want to communicate with the AI. You can always change later…
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-6 py-4">
          {availableModes.map((modeConfig) => (
            <label
              key={modeConfig.mode}
              className={`flex items-start gap-3 rounded-lg border p-3 ${
                selected === modeConfig.mode
                  ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-400 dark:bg-blue-900/30'
                  : 'border-gray-200 dark:border-gray-700'
              } cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800`}
            >
              <input
                type="radio"
                name="chat-mode"
                value={modeConfig.mode}
                checked={selected === modeConfig.mode}
                onChange={() => {
                  onSelect(modeConfig.mode)
                  onClose()
                }}
                className="mt-1"
              />
              <div>
                <div className="font-medium text-gray-900 dark:text-white">{ChatModeLabels[modeConfig.mode]}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">{modeConfig.description}</div>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}
