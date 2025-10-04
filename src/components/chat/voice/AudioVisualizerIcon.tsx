import { useState } from 'react';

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
`;

const AudioVisualizerIcon = ({ isConnecting }: { isConnecting: boolean }) => {
  const [isHovered, setIsHovered] = useState(false);

  const bars = [
    { height: '0.4rem', delay: '0ms' },
    { height: '0.8rem', delay: '50ms' },
    { height: '1.2rem', delay: '100ms' },
    { height: '0.7rem', delay: '150ms' },
    { height: '1rem', delay: '200ms' },
    { height: '0.4rem', delay: '250ms' },
  ];

  // Determine animation state
  const getAnimationState = () => {
    if (isConnecting) {
      return 'connecting'; // Connecting animation
    } else if (isHovered) {
      return 'hover'; // Gentle wave on hover
    } else {
      return 'idle'; // No movement when idle
    }
  };

  const animationState = getAnimationState();

  return (
    <>
      <style>{waveAnimation}</style>
      <div
        className={`group flex flex-col justify-center rounded-full focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-transform duration-200 ${
          isHovered ? 'scale-110' : 'scale-100'
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        // onClick={() => {
        //   if (!isConnected) {
        //     setIsConnecting(true);
        //     // Simulate connection process
        //     setTimeout(() => setIsConnecting(false), 3000);
        //   }
        // }}
      >
        <div
          className={`h-10 relative aspect-square flex items-center justify-center gap-0.5 rounded-full ring-1 ring-inset duration-100 before:absolute before:inset-0 before:rounded-full before:ring-0 before:transition-all ${
            isConnecting ? 'bg-gray-300 text-gray-800 ring-gray-400' : 'bg-slate-800 text-white ring-transparent'
          } before:[clip-path:circle(50%_at_50%_50%)]`}
        >
          {bars.map((bar, index) => (
            <div
              key={index}
              className={`w-0.5 relative z-10 rounded-full transition-all duration-200 ${
                isConnecting ? 'bg-gray-800' : 'bg-white'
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
  );
};

export default AudioVisualizerIcon;
