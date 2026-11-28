'use client'

interface LoadingScreenProps {
  text?: string
}

export function LoadingScreen({ text }: LoadingScreenProps) {
  return <LoadingScreenInner text={text} />
}

export default function LoadingScreenInner({ text }: LoadingScreenProps) {
  const displayText = text || 'Loading'

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#020203]">
      <style>{`
        @keyframes logoPulse {
          0%, 100% { 
            transform: scale(1); 
            filter: drop-shadow(0 0 20px rgba(185,28,28,0.3)); 
          }
          50% { 
            transform: scale(1.08); 
            filter: drop-shadow(0 0 40px rgba(185,28,28,0.6)); 
          }
        }
        @keyframes dotBounce {
          0%, 80%, 100% { opacity: 0.2; transform: translateY(0); }
          40% { opacity: 1; transform: translateY(-4px); }
        }
        .loading-logo { animation: logoPulse 2s ease-in-out infinite; }
        .dot-1 { animation: dotBounce 1.4s ease-in-out infinite; }
        .dot-2 { animation: dotBounce 1.4s ease-in-out 0.2s infinite; }
        .dot-3 { animation: dotBounce 1.4s ease-in-out 0.4s infinite; }
      `}</style>

      {/* Pulsing logo */}
      <div className="loading-logo mb-8">
        <img
          src="/logo-red-rabbit.jpg"
          alt="Red Rabbit"
          className="w-20 h-20 rounded-2xl object-cover"
        />
      </div>

      {/* Loading text with animated dots */}
      <div className="flex items-center gap-1 text-white/50 text-sm font-medium tracking-wider">
        <span>{displayText}</span>
        <span className="dot-1 inline-block w-1.5 h-1.5 rounded-full bg-red-500 ml-1" />
        <span className="dot-2 inline-block w-1.5 h-1.5 rounded-full bg-red-500" />
        <span className="dot-3 inline-block w-1.5 h-1.5 rounded-full bg-red-500" />
      </div>
    </div>
  )
}
