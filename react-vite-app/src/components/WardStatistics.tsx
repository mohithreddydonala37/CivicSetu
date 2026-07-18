import { useState, useEffect } from 'react';
import supabase from '../lib/supabase';
import LoadingSpinner from './LoadingSpinner';

interface WardStats {
  ward: string;
  total: number;
  resolved: number;
  resolutionRate: number;
}

export default function WardStatistics() {
  const [wardStats, setWardStats] = useState<WardStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWardStatistics();
  }, []);

  const fetchWardStatistics = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data: complaints, error: fetchError } = await supabase
        .from('complaints')
        .select('id, ward, status')
        .order('ward', { ascending: true });

      if (fetchError) {
        throw new Error(`Failed to fetch complaints: ${fetchError.message}`);
      }

      if (!complaints || complaints.length === 0) {
        setWardStats([]);
        setLoading(false);
        return;
      }

      const statsMap = new Map<string, { total: number; resolved: number }>();

      complaints.forEach((complaint) => {
        const ward = complaint.ward || 'Unknown';
        const current = statsMap.get(ward) || { total: 0, resolved: 0 };

        current.total += 1;
        if (complaint.status === 'resolved') {
          current.resolved += 1;
        }

        statsMap.set(ward, current);
      });

      const stats: WardStats[] = Array.from(statsMap.entries())
        .map(([ward, data]) => ({
          ward,
          total: data.total,
          resolved: data.resolved,
          resolutionRate: Math.round((data.resolved / data.total) * 100),
        }))
        .sort((a, b) => a.resolutionRate - b.resolutionRate);

      setWardStats(stats);
      console.log(`Fetched statistics for ${stats.length} wards:`, stats);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      console.error('Error fetching ward statistics:', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const isBottomThree = (index: number): boolean => {
    return index < 3;
  };

  const getProgressBarColor = (rate: number): string => {
    if (rate >= 70) return 'from-green-500 to-emerald-500';
    if (rate >= 40) return 'from-yellow-500 to-orange-500';
    return 'from-red-500 to-rose-500';
  };

  if (loading) {
    return (
      <div className="backdrop-blur-xl bg-cyan-900/20 border border-cyan-500/30 rounded-2xl shadow-2xl p-6 sm:p-8 text-center" style={{ boxShadow: '0 0 20px rgba(0, 217, 255, 0.1)' }}>
        <LoadingSpinner />
        <p className="text-white/60 mt-4">Loading ward statistics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="backdrop-blur-xl bg-red-500/20 border-2 border-red-500/40 rounded-2xl shadow-2xl p-8">
        <p className="text-red-300 font-medium">⚠️ Error loading ward statistics: {error}</p>
      </div>
    );
  }

  if (wardStats.length === 0) {
    return (
      <div className="backdrop-blur-xl bg-cyan-900/20 border border-cyan-500/30 rounded-2xl shadow-2xl p-8 text-center" style={{ boxShadow: '0 0 20px rgba(0, 217, 255, 0.1)' }}>
        <p className="text-white/60 font-medium">No complaint data available.</p>
      </div>
    );
  }

  return (
    <div className="backdrop-blur-xl bg-cyan-900/20 border border-cyan-500/30 rounded-2xl shadow-2xl overflow-hidden" style={{ boxShadow: '0 0 20px rgba(0, 217, 255, 0.1)' }}>
      <div className="p-6 border-b border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 to-purple-500/10">
        <h2 className="text-2xl font-bold text-white">Ward Performance Statistics</h2>
        <p className="text-white/60 text-sm mt-1">
          Sorted by resolution rate (worst performers first)
        </p>
      </div>

      {/* Table Wrapper */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-cyan-500/20 bg-gradient-to-r from-cyan-900/30 to-blue-900/30">
              <th className="px-6 py-4 text-left text-white/80 font-semibold">🏘️ Ward</th>
              <th className="px-6 py-4 text-center text-white/80 font-semibold">📊 Total</th>
              <th className="px-6 py-4 text-center text-white/80 font-semibold">✓ Resolved</th>
              <th className="px-6 py-4 text-center text-white/80 font-semibold">% Rate</th>
            </tr>
          </thead>
          <tbody>
            {wardStats.map((stat, index) => (
              <tr
                key={stat.ward}
                className={`border-b border-cyan-500/20 hover:bg-cyan-500/10 transition-all duration-200 ${
                  isBottomThree(index) ? 'border-l-4 border-l-red-500 bg-red-500/5' : ''
                }`}
              >
                <td
                  className={`px-6 py-4 text-white/80 font-medium ${
                    isBottomThree(index) ? 'pl-4' : ''
                  }`}
                >
                  <span className={`${isBottomThree(index) ? 'text-red-400' : ''}`}>
                    {stat.ward}
                  </span>
                </td>
                <td className="px-6 py-4 text-center text-white/80 font-semibold">{stat.total}</td>
                <td className="px-6 py-4 text-center text-white/80 font-semibold">{stat.resolved}</td>
                <td className="px-6 py-4 text-center">
                    <div className="w-16 bg-cyan-900/30 rounded-full h-2 overflow-hidden transform hover:scale-110 transition-transform" style={{ border: '1px solid rgba(0, 217, 255, 0.2)' }}>
                    <div className="w-16 bg-white/10 rounded-full h-2 overflow-hidden transform hover:scale-110 transition-transform">
                      <div
                        className={`h-full transition-all duration-500 bg-gradient-to-r ${getProgressBarColor(stat.resolutionRate)}`}
                        style={{ 
                          width: `${stat.resolutionRate}%`,
                          boxShadow: `0 0 10px rgba(${stat.resolutionRate >= 70 ? '34, 197, 94' : stat.resolutionRate >= 40 ? '234, 179, 8' : '239, 68, 68'}, 0.5)`,
                        }}
                      />
                    </div>
                    <span className="text-white/80 font-bold w-12 text-right">
                      {stat.resolutionRate}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-4 bg-gradient-to-r from-cyan-900/20 to-blue-900/20 border-t border-cyan-500/20 grid grid-cols-3 gap-4">
        <div className="text-center group hover:transform hover:scale-110 transition-transform">
          <p className="text-white/60 text-sm font-medium">Total Wards</p>
          <p className="text-2xl font-bold text-white mt-1 group-hover:text-cyan-400 transition-colors">{wardStats.length}</p>
        </div>
        <div className="text-center group hover:transform hover:scale-110 transition-transform">
          <p className="text-white/60 text-sm font-medium">Total Complaints</p>
          <p className="text-2xl font-bold text-white mt-1 group-hover:text-cyan-400 transition-colors">
            {wardStats.reduce((sum, w) => sum + w.total, 0)}
          </p>
        </div>
        <div className="text-center group hover:transform hover:scale-110 transition-transform">
          <p className="text-white/60 text-sm font-medium">Overall Resolution Rate</p>
          <p className="text-2xl font-bold text-white mt-1 group-hover:text-emerald-400 transition-colors">
            {wardStats.length > 0
              ? Math.round(
                  (wardStats.reduce((sum, w) => sum + w.resolved, 0) /
                    wardStats.reduce((sum, w) => sum + w.total, 0)) *
                    100
                )
              : 0}
            %
          </p>
        </div>
      </div>
    </div>
  );
}
