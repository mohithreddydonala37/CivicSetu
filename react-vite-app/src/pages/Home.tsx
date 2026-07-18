import { useState, useEffect } from 'react';

export default function Home() {
  const [counters, setCounters] = useState({ issues: 0, resolution: 0, departments: 0 });

  useEffect(() => {
    // Animate counters when component mounts
    const intervals = [
      setInterval(() => setCounters(prev => ({...prev, issues: Math.min(prev.issues + 30, 1000)})), 30),
      setInterval(() => setCounters(prev => ({...prev, resolution: Math.min(prev.resolution + 1.5, 95)})), 40),
      setInterval(() => setCounters(prev => ({...prev, departments: Math.min(prev.departments + 1.5, 50)})), 35),
    ];
    
    return () => intervals.forEach(interval => clearInterval(interval));
  }, []);

  const features = [
    {
      icon: '📝',
      title: 'Report Issues',
      description: 'Submit civic complaints with photos and AI-powered categorization',
      color: 'from-blue-500/20 to-cyan-500/20',
      borderColor: 'border-blue-400/30',
    },
    {
      icon: '🗺️',
      title: 'Track Locations',
      description: 'See all reported issues on an interactive heat map',
      color: 'from-purple-500/20 to-pink-500/20',
      borderColor: 'border-purple-400/30',
    },
    {
      icon: '📊',
      title: 'View Analytics',
      description: 'Monitor city-wide statistics and resolution trends',
      color: 'from-orange-500/20 to-red-500/20',
      borderColor: 'border-orange-400/30',
    },
    {
      icon: '👮',
      title: 'Officer Tracking',
      description: 'Manage and resolve complaints efficiently',
      color: 'from-green-500/20 to-emerald-500/20',
      borderColor: 'border-green-400/30',
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-teal-500/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-cyan-500/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-indigo-500/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
        
        {/* Additional floating elements */}
        <div className="absolute top-1/3 right-1/4 w-48 h-48 bg-pink-500/10 rounded-full mix-blend-screen filter blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 left-1/3 w-56 h-56 bg-blue-500/10 rounded-full mix-blend-screen filter blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Hero Section */}
      <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 relative overflow-hidden perspective">
        <div className="max-w-4xl w-full text-center animate-fadeInUp">
          {/* Main Title with 3D effect */}
          <div className="mb-8 space-y-4">
            <h1 className="text-5xl sm:text-7xl font-black bg-gradient-to-r from-teal-300 via-cyan-300 to-blue-300 bg-clip-text text-transparent 
              animate-fadeInUp transform-gpu hover:scale-105 transition-transform duration-300
              drop-shadow-lg"
              style={{
                textShadow: '0 0 30px rgba(16, 185, 129, 0.3)',
                animation: 'fadeInUp 0.8s ease-out, float 4s ease-in-out infinite',
              }}>
              CivicHub
            </h1>
            <p className="text-2xl sm:text-3xl font-semibold text-white/90 animate-slideInLeft"
              style={{ animationDelay: '0.1s' }}>
              Report • Track • Resolve
            </p>
          </div>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-white/70 mb-12 max-w-2xl mx-auto leading-relaxed animate-slideInRight"
            style={{ animationDelay: '0.2s' }}>
            Empower your community by reporting civic issues. Our AI-powered system helps classify problems and route them to the right departments for quick resolution.
          </p>

          {/* CTA Buttons with enhanced effects */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-scaleIn"
            style={{ animationDelay: '0.3s' }}>
            <a href="/report" 
              className="group relative px-8 py-4 rounded-lg overflow-hidden font-bold text-lg
                transform hover:scale-105 active:scale-95 transition-all duration-300
                shadow-lg hover:shadow-2xl hover:shadow-teal-500/50"
              style={{
                background: 'linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%)',
              }}>
              <div className="absolute inset-0 bg-gradient-to-r from-teal-400 to-cyan-400 opacity-0 group-hover:opacity-50 blur-xl transition-opacity"></div>
              <div className="relative flex items-center justify-center gap-2 text-white">
                <span>🚀</span>
                Start Reporting
              </div>
            </a>
            
            <a href="/dashboard" 
              className="group relative px-8 py-4 rounded-lg overflow-hidden font-bold text-lg
                transform hover:scale-105 active:scale-95 transition-all duration-300
                text-white border-2 border-white/30 hover:border-white/60
                hover:bg-white/10 hover:shadow-lg hover:shadow-cyan-500/30">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/0 to-teal-400/0 group-hover:from-cyan-400/20 group-hover:to-teal-400/20 transition-all"></div>
              <div className="relative flex items-center justify-center gap-2">
                <span>📊</span>
                View Dashboard
              </div>
            </a>
          </div>

          {/* Features Grid with hover depth effect */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeInUp"
            style={{ animationDelay: '0.4s' }}>
            {features.map((feature, index) => (
              <div
                key={index}
                className="group relative perspective"
                style={{
                  animationDelay: `${0.5 + index * 0.1}s`,
                }}>
                <div
                  className={`backdrop-blur-xl bg-gradient-to-br ${feature.color} border-2 ${feature.borderColor}
                    rounded-2xl p-8 hover:border-teal-500/60 transition-all duration-300
                    transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl
                    shadow-lg hover:shadow-teal-500/30 group-hover:shadow-xl
                    hover:transform-3d animate-fadeInUp`}
                  style={{
                    animationDelay: `${0.5 + index * 0.1}s`,
                  }}>
                  <div className="text-6xl mb-4 group-hover:scale-125 group-hover:rotate-12 transition-transform duration-300"
                    style={{ display: 'inline-block' }}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-white/60 group-hover:text-white/80 transition-colors">{feature.description}</p>
                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 
                    bg-gradient-to-t from-teal-500/10 to-transparent transition-opacity duration-300 pointer-events-none"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Section with animated counters */}
      <div className="py-20 px-4 sm:px-8 bg-white/5 border-t border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-r from-teal-500/5 to-cyan-500/5"></div>
        </div>
        
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12 text-white animate-fadeInUp">
            Making an Impact
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { number: counters.issues, label: 'Issues Reported', suffix: '+', color: 'from-teal-400 to-cyan-400' },
              { number: counters.resolution, label: 'Resolution Rate', suffix: '%', color: 'from-cyan-400 to-blue-400' },
              { number: counters.departments, label: 'Departments Connected', suffix: '+', color: 'from-blue-400 to-indigo-400' }
            ].map((stat, index) => (
              <div key={index} className="text-center group perspective animate-fadeInUp"
                style={{ animationDelay: `${0.6 + index * 0.1}s` }}>
                <div className="transform group-hover:scale-110 group-hover:rotate-3d transition-all duration-300
                  p-6 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 
                  border border-white/10 group-hover:border-teal-500/30
                  group-hover:shadow-lg group-hover:shadow-teal-500/20">
                  <p className={`text-5xl font-black bg-gradient-to-r ${stat.color} bg-clip-text text-transparent mb-2`}>
                    {Math.round(stat.number)}{stat.suffix}
                  </p>
                  <p className="text-white/60 text-lg group-hover:text-white/80 transition-colors">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom CTA Section */}
      <div className="py-12 px-4 sm:px-8 text-center">
        <div className="max-w-2xl mx-auto animate-fadeInUp"
          style={{ animationDelay: '1s' }}>
          <p className="text-white/70 mb-6">Ready to make your city better?</p>
          <a href="/report" 
            className="inline-block px-12 py-4 bg-gradient-to-r from-teal-500 to-cyan-500 
              text-white font-bold rounded-xl shadow-lg hover:shadow-2xl
              transform hover:scale-105 active:scale-95 transition-all duration-200
              hover:shadow-teal-500/50">
            Get Started Now →
          </a>
        </div>
      </div>
    </div>
  );
}
