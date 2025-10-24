const pulsingDotsStyles = `
  @keyframes scaleDot {
    0%, 100% { transform: scale(0.5); }
    50% { transform: scale(1.5); }
  }

  .pulsing-dot {
    animation: scaleDot 1s ease-in-out infinite;
  }

  .pulsing-dot:nth-child(2) {
    animation-delay: 0.2s;
  }

  .pulsing-dot:nth-child(3) {
    animation-delay: 0.4s;
  }
`

export function PulsingDots() {
  return (
    <>
      <style>{pulsingDotsStyles}</style>
      <div className="flex items-center space-x-2">
        <div className="pulsing-dot h-2 w-2 rounded-full bg-gray-400 dark:bg-gray-300"></div>
        <div className="pulsing-dot h-2 w-2 rounded-full bg-gray-400 dark:bg-gray-300"></div>
        <div className="pulsing-dot h-2 w-2 rounded-full bg-gray-400 dark:bg-gray-300"></div>
      </div>
    </>
  )
}
