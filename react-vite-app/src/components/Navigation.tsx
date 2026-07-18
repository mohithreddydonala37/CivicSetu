import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';

export default function Navigation() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const logoRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (logoRef.current) {
        const rect = logoRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        setMousePos({ x, y });
      }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const isActive = (path: string): boolean => {
    return location.pathname === path;
  };

  const getLinkClasses = (path: string): string => {
    const baseClasses = 'px-4 py-2 font-medium rounded-lg transition-all duration-300 flex items-center gap-1 whitespace-nowrap text-sm sm:text-base';
    
    if (isActive(path)) {
      return `${baseClasses} relative text-white font-semibold
        bg-gradient-to-r from-teal-500/40 to-cyan-500/40 
        border border-teal-400/60 
        shadow-lg shadow-teal-500/30
        hover:shadow-xl hover:shadow-teal-500/40
        transform hover:scale-105 active:scale-95`;
    }
    
    return `${baseClasses} text-white/70 hover:text-white 
      hover:bg-white/5 hover:border border-transparent hover:border-white/20
      transform hover:scale-105 active:scale-95
      transition-transform duration-200`;
  };

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled ? 'py-2' : 'py-4'
    }`}
      style={{
        backdropFilter: 'blur(16px)',
        background: scrolled 
          ? 'linear-gradient(to bottom, rgba(255,255,255,0.08), rgba(255,255,255,0.04))'
          : 'linear-gradient(to bottom, rgba(255,255,255,0.12), rgba(255,255,255,0.06))',
        borderBottom: scrolled 
          ? '1px solid rgba(255,255,255,0.08)' 
          : '1px solid rgba(255,255,255,0.12)',
        boxShadow: scrolled ? '0 10px 30px rgba(0,0,0,0.3)' : '0 5px 20px rgba(0,0,0,0.1)',
      }}>
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-8 px-4 sm:px-8">
        {/* Logo with 3D effect */}
        <Link 
          ref={logoRef}
          to="/"
          className="font-bold text-xl sm:text-2xl bg-gradient-to-r from-teal-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent
            transform hover:scale-110 active:scale-95 transition-transform duration-200
            hover:drop-shadow-lg cursor-pointer will-change-transform"
          style={{
            textShadow: '0 0 20px rgba(16, 185, 129, 0.3)',
            transform: `perspective(1200px) rotateX(${(mousePos.y - 0.5) * 10}deg) rotateY(${(mousePos.x - 0.5) * -10}deg) scale(${scrolled ? 0.95 : 1})`
          }}>
          ✨ CivicHub
        </Link>
        
        {/* Nav Links */}
        <div className="flex gap-1 sm:gap-2">
          <Link 
            to="/" 
            className={getLinkClasses('/')}
            title="Home">
            <span>🏠</span>
            <span className="hidden sm:inline">Home</span>
          </Link>
          <Link 
            to="/report" 
            className={getLinkClasses('/report')}
            title="Report Issue">
            <span>📝</span>
            <span className="hidden sm:inline">Report</span>
          </Link>
          <Link 
            to="/dashboard" 
            className={getLinkClasses('/dashboard')}
            title="Dashboard">
            <span>📊</span>
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
          <Link 
            to="/officer" 
            className={getLinkClasses('/officer')}
            title="Officer Panel">
            <span>👮</span>
            <span className="hidden sm:inline">Officer</span>
          </Link>
        </div>

        {/* Animated indicator */}
        <div className="hidden sm:flex items-center gap-2 ml-auto">
          <div className="w-2 h-2 rounded-full bg-gradient-to-r from-teal-400 to-cyan-400 animate-pulse"></div>
          <span className="text-white/50 text-xs font-mono">LIVE</span>
        </div>
      </div>
    </nav>
  );
}
