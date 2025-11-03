'use client'

import { Volume2, VolumeX } from 'lucide-react'
import React, { useState } from 'react'

type PlayPauseButtonProps = {
  onTogglePlayPause: (pause: boolean) => void
}

export default function PlayPauseButton({ onTogglePlayPause }: PlayPauseButtonProps) {
  const leftClasses = `h-10 px-3 text-sm flex items-center gap-1 border border-gray-300 bg-white hover:bg-gray-100 dark:border-gray-700 dark:bg-[#222] dark:text-white dark:hover:bg-gray-800 rounded-l-full rounded-r-none`
  const [pause, setPause] = useState(false)
  return (
    <div className="inline-flex items-center">
      <button
        type="button"
        onClick={() => {
          setPause((prev) => {
            onTogglePlayPause(!prev)
            return !prev
          })
        }}
        className={leftClasses}
        aria-label="Play or Pause voice"
      >
        {pause ? <VolumeX className="h-4 w-4 text-gray-400" /> : <Volume2 className="h-4 w-4" />}
      </button>
    </div>
  )
}
