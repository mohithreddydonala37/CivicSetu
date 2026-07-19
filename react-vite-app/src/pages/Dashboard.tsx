import HeatMap from '../components/HeatMap';
import WardStatistics from '../components/WardStatistics';
import WeeklyResolvedChart from '../components/WeeklyResolvedChart';
import RouteSafetyChecker from '../components/RouteSafetyChecker';
import ErrorBoundary from '../components/ErrorBoundary';

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 p-4 sm:p-8 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-cyan-500/15 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
        <div className="absolute top-1/2 -right-1/4 w-96 h-96 bg-cyan-500/15 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute -bottom-1/4 left-1/2 w-96 h-96 bg-cyan-600/10 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      <div className="w-full max-w-7xl mx-auto perspective">
        {/* Header */}
        <div className="mb-8 sm:mb-12 animate-fadeInUp">
          <h1 className="text-4xl sm:text-6xl font-bold mb-3 bg-gradient-to-r from-cyan-300 via-cyan-300 to-blue-300 bg-clip-text text-transparent
            transform hover:scale-105 transition-transform duration-300"
            style={{
              textShadow: '0 0 30px rgba(16, 185, 129, 0.3)',
            }}>
            Dashboard
          </h1>
          <p className="text-lg sm:text-xl text-white/70 font-medium">
            Real-time civic issues tracking & city-wide analytics
          </p>
        </div>

        {/* HeatMap Section - Wrapped in Error Boundary */}
        <div className="mb-8 backdrop-blur-xl bg-gradient-to-br from-cyan-900/20 to-blue-900/20 border-2 border-cyan-500/40 rounded-3xl shadow-2xl overflow-hidden 
          hover:border-cyan-400/60 hover:shadow-cyan-500/30 transition-all duration-300 transform hover:scale-101 hover:-translate-y-1 animate-fadeInUp"
          style={{ animationDelay: '0.1s', boxShadow: '0 0 20px rgba(0, 217, 255, 0.1)' }}>
          <div className="p-6 sm:p-8 border-b border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 to-blue-500/10">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <span className="text-3xl">🗺️</span>
              Issue Distribution Map
            </h2>
            <p className="text-white/60 text-sm mt-2">Visualize complaints across the city</p>
          </div>
          <ErrorBoundary sectionName="HeatMap">
            <HeatMap />
          </ErrorBoundary>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Ward Statistics - Wrapped in Error Boundary */}
          <div className="backdrop-blur-xl bg-gradient-to-br from-cyan-900/20 to-blue-900/20 border-2 border-cyan-500/40 rounded-3xl shadow-2xl overflow-hidden 
            hover:border-cyan-400/60 hover:shadow-cyan-500/30 transition-all duration-300 transform hover:scale-101 hover:-translate-y-1 animate-fadeInUp"
            style={{ animationDelay: '0.2s', boxShadow: '0 0 20px rgba(0, 217, 255, 0.1)' }}>
            <div className="p-6 sm:p-8 border-b border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 to-purple-500/10">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <span className="text-3xl">📊</span>
                Ward Statistics
              </h2>
              <p className="text-white/60 text-sm mt-2">Performance by ward</p>
            </div>
            <ErrorBoundary sectionName="WardStatistics">
              <WardStatistics />
            </ErrorBoundary>
          </div>

          {/* Weekly Resolved Chart - Wrapped in Error Boundary */}
          <div className="backdrop-blur-xl bg-gradient-to-br from-cyan-900/20 to-blue-900/20 border-2 border-cyan-500/40 rounded-3xl shadow-2xl overflow-hidden 
            hover:border-cyan-400/60 hover:shadow-cyan-500/30 transition-all duration-300 transform hover:scale-101 hover:-translate-y-1 animate-fadeInUp"
            style={{ animationDelay: '0.3s', boxShadow: '0 0 20px rgba(0, 217, 255, 0.1)' }}>
            <div className="p-6 sm:p-8 border-b border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 to-orange-500/10">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <span className="text-3xl">📈</span>
                Resolution Trends
              </h2>
              <p className="text-white/60 text-sm mt-2">Last 4 weeks overview</p>
            </div>
            <ErrorBoundary sectionName="WeeklyResolvedChart">
              <WeeklyResolvedChart />
            </ErrorBoundary>
          </div>
        </div>

        {/* Route Safety Checker - Wrapped in Error Boundary */}
        <div className="backdrop-blur-xl bg-gradient-to-br from-cyan-900/20 to-blue-900/20 border-2 border-cyan-500/40 rounded-3xl shadow-2xl overflow-hidden 
          hover:border-cyan-400/60 hover:shadow-cyan-500/30 transition-all duration-300 transform hover:scale-101 hover:-translate-y-1 animate-fadeInUp"
          style={{ animationDelay: '0.4s', boxShadow: '0 0 20px rgba(0, 217, 255, 0.1)' }}>
          <div className="p-6 sm:p-8 border-b border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 to-green-500/10">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <span className="text-3xl">🛣️</span>
              Route Safety Check
            </h2>
            <p className="text-white/60 text-sm mt-2">Check for unsafe areas on your route</p>
          </div>
          <ErrorBoundary sectionName="RouteSafetyChecker">
            <RouteSafetyChecker />
          </ErrorBoundary>
        </div>

        {/* Footer Info */}
        <div className="mt-12 text-center text-white/50 text-sm animate-fadeInUp" style={{ animationDelay: '0.5s' }}>
          <p>Last updated: Just now • Dashboard updates in real-time</p>
        </div>
      </div>
    </div>
  );
}
