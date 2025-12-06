import { useState } from 'react'

const waveAnimation = `
  @keyframes wave {
    0%, 100% { transform: scaleY(0.3); }
    50% { transform: scaleY(1); }
  }
  
  @keyframes waveHover {
    0% { transform: scaleY(0.3) translateX(-2px); }
    25% { transform: scaleY(1) translateX(0px); }
    50% { transform: scaleY(0.8) translateX(2px); }
    75% { transform: scaleY(1.2) translateX(0px); }
    100% { transform: scaleY(0.3) translateX(-2px); }
  }
  
  @keyframes waveHoverOnce {
    0% { transform: scaleY(1); }
    50% { transform: scaleY(1.5); }
    100% { transform: scaleY(1); }
  }
  
  @keyframes connectingWave {
    0% { transform: scaleY(0.1); }
    50% { transform: scaleY(2.5); }
    100% { transform: scaleY(0.1); }
  }
`

type AudioVisualizerIconProps = {
  isConnecting: boolean
  isActive?: boolean
}

const AudioVisualizerIcon = ({ isConnecting, isActive = false }: AudioVisualizerIconProps) => {
  const [isHovered, setIsHovered] = useState(false)
  console.log('isActive', isActive)

  const bars = [
    { height: '0.4rem', delay: '0ms' },
    { height: '0.8rem', delay: '50ms' },
    { height: '1.2rem', delay: '100ms' },
    { height: '0.7rem', delay: '150ms' },
    { height: '1rem', delay: '200ms' },
    { height: '0.4rem', delay: '250ms' },
  ]

  // Determine animation state
  const getAnimationState = () => {
    if (isConnecting) {
      return 'connecting' // Connecting animation
    } else if (isHovered) {
      return 'hover' // Gentle wave on hover
    } else {
      return 'idle' // No movement when idle
    }
  }

  const animationState = getAnimationState()
  const tone = isActive ? 'active' : 'idle'

  return (
    <>
      <style>{waveAnimation}</style>
      <div
        className={`group focus-visible:ring-ring flex flex-col justify-center rounded-full transition-transform duration-200 focus:outline-none focus-visible:ring-1 focus-visible:outline-none ${
          isHovered ? 'scale-110' : 'scale-100'
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div
          className={`relative flex aspect-square h-10 items-center justify-center gap-0.5 rounded-full ring-1 duration-100 ring-inset before:absolute before:inset-0 before:rounded-full before:ring-0 before:transition-all ${
            tone === 'active'
              ? 'bg-slate-900 text-white ring-slate-700 dark:bg-slate-900 dark:text-white dark:ring-slate-700'
              : 'bg-white text-slate-900 ring-slate-200 dark:bg-transparent dark:text-slate-100 dark:ring-slate-700'
          } before:[clip-path:circle(50%_at_50%_50%)]`}
        >
          {bars.map((bar, index) => (
            <div
              key={index}
              className={`relative z-10 w-0.5 rounded-full transition-all duration-200 ${
                tone === 'active' ? 'bg-white' : 'bg-slate-900 dark:bg-slate-100'
              }`}
              style={{
                height: isConnecting ? '0.4rem' : bar.height,
                animation:
                  animationState === 'connecting'
                    ? `connectingWave 0.8s ease-in-out infinite ${index * 0.1}s`
                    : animationState === 'hover'
                      ? `waveHoverOnce 0.3s ease-in-out ${index * 0.05}s`
                      : 'none', // No animation for idle state
              }}
            />
          ))}
        </div>
      </div>
    </>
  )
}

export default AudioVisualizerIcon
