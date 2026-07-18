export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center">
      <div className="relative w-16 h-16">
        {/* Outer rotating ring */}
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-cyan-400 border-r-cyan-400 animate-spin" 
          style={{ animationDuration: '2s', boxShadow: '0 0 20px rgba(0, 217, 255, 0.6)' }}
        ></div>
        
        {/* Middle counter-rotating ring */}
        <div className="absolute inset-1 rounded-full border-4 border-transparent border-b-cyan-400 border-l-cyan-400 animate-spin" 
          style={{ animationDuration: '3s', animationDirection: 'reverse', boxShadow: '0 0 15px rgba(0, 217, 255, 0.4)' }}
        ></div>
        
        {/* Inner pulsing dot */}
        <div className="absolute inset-4 rounded-full bg-cyan-400 animate-pulse" 
          style={{ animationDuration: '1.5s', boxShadow: '0 0 25px rgba(0, 217, 255, 0.8)' }}
        ></div>
        
        {/* Glow effect */}
        <div className="absolute -inset-2 rounded-full bg-cyan-500/40 blur-lg animate-pulse"
          style={{ animationDuration: '2s', boxShadow: '0 0 40px rgba(0, 217, 255, 0.6)' }}
        ></div>
      </div>
    </div>
  );
}
