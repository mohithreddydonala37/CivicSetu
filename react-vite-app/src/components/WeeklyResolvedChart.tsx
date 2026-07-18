import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import supabase from '../lib/supabase';
import LoadingSpinner from './LoadingSpinner';

interface WeeklyData {
  week: string;
  resolved: number;
}

export default function WeeklyResolvedChart() {
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWeeklyResolvedComplaints();
  }, []);

  const fetchWeeklyResolvedComplaints = async () => {
    setLoading(true);
    setError(null);

    try {
      const fourWeeksAgo = new Date();
      fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);

      const { data: complaints, error: fetchError } = await supabase
        .from('complaints')
        .select('id, created_at, status')
        .gte('created_at', fourWeeksAgo.toISOString())
        .eq('status', 'resolved')
        .order('created_at', { ascending: true });

      if (fetchError) {
        throw new Error(`Failed to fetch complaints: ${fetchError.message}`);
      }

      if (!complaints || complaints.length === 0) {
        setWeeklyData(generateEmptyWeeklyData());
        setLoading(false);
        return;
      }

      const weeklyMap = new Map<string, number>();

      complaints.forEach((complaint) => {
        const date = new Date(complaint.created_at);
        const weekLabel = getWeekLabel(date);
        const current = weeklyMap.get(weekLabel) || 0;
        weeklyMap.set(weekLabel, current + 1);
      });

      const allWeeks = generateWeekLabels();
      const data: WeeklyData[] = allWeeks.map((week) => ({
        week,
        resolved: weeklyMap.get(week) || 0,
      }));

      setWeeklyData(data);
      console.log('Weekly resolved complaints:', data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      console.error('Error fetching weekly data:', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getWeekLabel = (date: Date): string => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d.setDate(diff));

    const startDate = monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endDate = new Date(monday.getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString(
      'en-US',
      { month: 'short', day: 'numeric' }
    );

    return `${startDate} - ${endDate}`;
  };

  const generateWeekLabels = (): string[] => {
    const weeks: string[] = [];
    const today = new Date();

    for (let i = 3; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - 7 * i);
      weeks.push(getWeekLabel(date));
    }

    return weeks;
  };

  const generateEmptyWeeklyData = (): WeeklyData[] => {
    return generateWeekLabels().map((week) => ({
      week,
      resolved: 0,
    }));
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gradient-to-br from-cyan-900/30 to-blue-900/30 border-2 border-cyan-400/50 rounded-lg p-3 backdrop-blur-xl shadow-lg" style={{ boxShadow: '0 0 15px rgba(0, 217, 255, 0.2)' }}>
          <p className="text-white/90 text-sm font-medium">{payload[0].payload.week}</p>
          <p className="text-teal-400 font-bold text-lg">{payload[0].value} resolved</p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="backdrop-blur-xl bg-cyan-900/20 border border-cyan-500/30 rounded-2xl shadow-2xl p-6 sm:p-8 text-center" style={{ boxShadow: '0 0 20px rgba(0, 217, 255, 0.1)' }}>
        <LoadingSpinner />
        <p className="text-white/60 mt-4">Loading weekly data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="backdrop-blur-xl bg-red-500/20 border-2 border-red-500/40 rounded-2xl shadow-2xl p-6 sm:p-8">
        <p className="text-red-300 font-medium">⚠️ Error loading chart data: {error}</p>
      </div>
    );
  }

  return (
    <div className="backdrop-blur-xl bg-cyan-900/20 border border-cyan-500/30 rounded-2xl shadow-2xl overflow-hidden" style={{ boxShadow: '0 0 20px rgba(0, 217, 255, 0.1)' }}>
      <div className="p-6 border-b border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 to-orange-500/10">
        <h2 className="text-2xl font-bold text-white">Complaints Resolved Per Week</h2>
        <p className="text-white/60 text-sm mt-1">Last 4 weeks overview</p>
      </div>

      <div className="p-6">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weeklyData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
            <XAxis
              dataKey="week"
              stroke="rgba(255, 255, 255, 0.6)"
              style={{ fontSize: '12px' }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis
              stroke="rgba(255, 255, 255, 0.6)"
              style={{ fontSize: '12px' }}
              label={{ value: 'Complaints Resolved', angle: -90, position: 'insideLeft', fill: 'rgba(255, 255, 255, 0.6)' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ paddingTop: '20px', color: 'rgba(255, 255, 255, 0.6)' }} />
            <Bar
              dataKey="resolved"
              fill="#00D9FF"
              name="Resolved Complaints"
              radius={[8, 8, 0, 0]}
              animationDuration={1000}
              filter="drop-shadow(0 4px 6px rgba(0, 217, 255, 0.3))"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Stats */}
      <div className="px-6 py-4 bg-gradient-to-r from-cyan-900/20 to-blue-900/20 border-t border-cyan-500/20 grid grid-cols-3 gap-4">
        <div className="text-center group hover:transform hover:scale-110 transition-transform">
          <p className="text-white/60 text-sm font-medium">Total Resolved (4w)</p>
          <p className="text-2xl font-bold text-white mt-1 group-hover:text-teal-400 transition-colors">
            {weeklyData.reduce((sum, w) => sum + w.resolved, 0)}
          </p>
        </div>
        <div className="text-center group hover:transform hover:scale-110 transition-transform">
          <p className="text-white/60 text-sm font-medium">Weekly Average</p>
          <p className="text-2xl font-bold text-white mt-1 group-hover:text-cyan-400 transition-colors">
            {weeklyData.length > 0
              ? Math.round(weeklyData.reduce((sum, w) => sum + w.resolved, 0) / weeklyData.length)
              : 0}
          </p>
        </div>
        <div className="text-center group hover:transform hover:scale-110 transition-transform">
          <p className="text-white/60 text-sm font-medium">Peak Week</p>
          <p className="text-2xl font-bold text-teal-400 mt-1 group-hover:text-emerald-400 transition-colors">
            {weeklyData.length > 0 ? Math.max(...weeklyData.map((w) => w.resolved)) : 0}
          </p>
        </div>
      </div>
    </div>
  );
}
