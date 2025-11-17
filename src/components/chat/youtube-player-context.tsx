'use client'

import { createContext, useCallback, useContext, useRef, useState } from 'react'

interface YoutubePlayerContextValue {
  activePlayerId: string | null
  setActivePlayer: (playerId: string | null) => void
  pauseAllPlayers: () => void
  registerPlayer: (playerId: string, pauseFn: () => void) => () => void
}

const YoutubePlayerContext = createContext<YoutubePlayerContextValue | null>(null)

export function YoutubePlayerProvider({ children }: { children: React.ReactNode }) {
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null)
  const playersRef = useRef<Map<string, () => void>>(new Map())

  const setActivePlayer = useCallback((playerId: string | null) => {
    setActivePlayerId((prevId) => {
      // Pause the previously active player
      if (prevId && prevId !== playerId) {
        const prevPauseFn = playersRef.current.get(prevId)
        if (prevPauseFn) {
          prevPauseFn()
        }
      }
      return playerId
    })
  }, [])

  const pauseAllPlayers = useCallback(() => {
    playersRef.current.forEach((pauseFn) => {
      pauseFn()
    })
    setActivePlayerId(null)
  }, [])

  const registerPlayer = useCallback((playerId: string, pauseFn: () => void) => {
    playersRef.current.set(playerId, pauseFn)
    return () => {
      playersRef.current.delete(playerId)
      setActivePlayerId((prevId) => (prevId === playerId ? null : prevId))
    }
  }, [])

  return (
    <YoutubePlayerContext.Provider
      value={{
        activePlayerId,
        setActivePlayer,
        pauseAllPlayers,
        registerPlayer,
      }}
    >
      {children}
    </YoutubePlayerContext.Provider>
  )
}

export function useYoutubePlayer() {
  const context = useContext(YoutubePlayerContext)
  if (!context) {
    throw new Error('useYoutubePlayer must be used within YoutubePlayerProvider')
  }
  return context
}
