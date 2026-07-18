import { useState, useEffect } from 'react';
import supabase from '../lib/supabase';
import { suggestSafeRoute } from '../lib/tools/suggestSafeRoute';


interface RouteSuggestion {
  suggestion: string;
  unsafeWards: Array<{
    ward: string;
    unsafeCount: number;
  }>;
  safeAlternative?: string;
}

export default function RouteSafetyChecker() {
  const [wards, setWards] = useState<string[]>([]);
  const [startWard, setStartWard] = useState<string>('');
  const [endWard, setEndWard] = useState<string>('');
  const [suggestion, setSuggestion] = useState<RouteSuggestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingWards, setLoadingWards] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAvailableWards();
  }, []);

  const fetchAvailableWards = async () => {
    setLoadingWards(true);
    try {
      const { data, error: fetchError } = await supabase
        .from('complaints')
        .select('ward')
        .order('ward', { ascending: true });

      if (fetchError) {
        throw new Error(`Failed to fetch wards: ${fetchError.message}`);
      }

      if (data) {
        const uniqueWards = Array.from(new Set(data.map((c) => c.ward).filter(Boolean)));
        setWards(uniqueWards);

        if (uniqueWards.length > 0) {
          setStartWard(uniqueWards[0]);
          setEndWard(uniqueWards[Math.min(1, uniqueWards.length - 1)]);
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error('Error fetching wards:', errorMessage);
    } finally {
      setLoadingWards(false);
    }
  };

  const handleCheckRoute = async () => {
    if (!startWard || !endWard) {
      setError('Please select both start and end wards');
      return;
    }

    setLoading(true);
    setError(null);
    setSuggestion(null);

    try {
      const result = await suggestSafeRoute(startWard, endWard);
      setSuggestion(result);
      console.log('Route safety suggestion:', result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error('Route check error:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };


  const getSuggestionColor = () => {
    if (!suggestion) return 'text-white/80';
    if (suggestion.suggestion.includes('⚠')) return 'text-yellow-400';
    if (suggestion.suggestion.includes('✓')) return 'text-cyan-400';
    return 'text-white/80';
  };

  const getSuggestionBgColor = () => {
    if (!suggestion) return 'from-white/10 to-white/5';
    if (suggestion.suggestion.includes('⚠')) return 'from-yellow-500/20 to-yellow-500/10';
    if (suggestion.suggestion.includes('✓')) return 'from-cyan-500/20 to-cyan-500/10';
    return 'from-white/10 to-white/5';
  };

  return (
    <div className="backdrop-blur-xl bg-cyan-900/20 border border-cyan-500/30 rounded-2xl shadow-2xl overflow-hidden" style={{ boxShadow: '0 0 20px rgba(0, 217, 255, 0.1)' }}>
      <div className="p-4 sm:p-6 border-b border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 to-green-500/10">
        <h2 className="text-xl sm:text-2xl font-bold text-white">Route Safety Checker</h2>
        <p className="text-white/60 text-sm mt-1">
          Check for unsafe area reports along your route
        </p>
      </div>

      <div className="p-4 sm:p-6 space-y-4">
        {/* Ward Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {/* Start Ward */}
          <div className="group">
            <label className="block text-white/80 font-semibold mb-2 text-sm">From Ward</label>
            <select
              value={startWard}
              onChange={(e) => setStartWard(e.target.value)}
              disabled={loading || loadingWards}
              className="w-full bg-gradient-to-r from-cyan-900/30 to-blue-900/30 border-2 border-cyan-500/40 rounded-xl p-3
                text-white/80 focus:border-cyan-300 focus:outline-none
                focus:ring-2 focus:ring-cyan-400/50 transition-all duration-300
                disabled:opacity-50 disabled:cursor-not-allowed
                hover:border-cyan-400/60 hover:bg-cyan-900/40 group-hover:shadow-lg"
                style={{ boxShadow: 'inset 0 0 10px rgba(0, 217, 255, 0.1)' }}
            >
              <option value="">Select start ward...</option>
              {wards.map((ward) => (
                <option key={ward} value={ward}>
                  {ward}
                </option>
              ))}
            </select>
          </div>

          {/* End Ward */}
          <div className="group">
            <label className="block text-white/80 font-semibold mb-2 text-sm">To Ward</label>
            <select
              value={endWard}
              onChange={(e) => setEndWard(e.target.value)}
              className="w-full bg-gradient-to-r from-cyan-900/30 to-blue-900/30 border-2 border-cyan-500/40 rounded-xl p-3
                text-white/80 focus:border-cyan-300 focus:outline-none
                focus:ring-2 focus:ring-cyan-400/50 transition-all duration-300
                disabled:opacity-50 disabled:cursor-not-allowed
                hover:border-cyan-400/60 hover:bg-cyan-900/40 group-hover:shadow-lg"
                style={{ boxShadow: 'inset 0 0 10px rgba(0, 217, 255, 0.1)' }}
            >
              <option value="">Select end ward...</option>
              {wards.map((ward) => (
                <option key={ward} value={ward}>
                  {ward}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-4 bg-gradient-to-r from-red-500/20 to-red-500/10 border-2 border-red-500/40 rounded-xl animate-slideInRight">
            <p className="text-red-300 text-sm font-medium">🚨 {error}</p>
          </div>
        )}

        {/* Check Route Button */}
        <button
          onClick={handleCheckRoute}
          disabled={loading || loadingWards || !startWard || !endWard}
          className="w-full group relative overflow-hidden rounded-xl transition-all duration-300 
            transform hover:scale-105 active:scale-95 disabled:scale-100 disabled:opacity-60
            text-white font-bold py-3 sm:py-4 px-4 text-sm sm:text-base
            shadow-lg hover:shadow-xl"
          style={{
            background: loading 
              ? 'rgba(0, 217, 255, 0.3)' 
              : 'linear-gradient(135deg, rgba(0, 217, 255, 0.6), rgba(0, 217, 255, 0.6))',
            boxShadow: 'inset 0 0 10px rgba(0, 217, 255, 0.2), 0 0 20px rgba(0, 217, 255, 0.3)',
          }}>
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/0 to-cyan-300/0 group-hover:from-cyan-400/30 group-hover:to-cyan-300/30 transition-all"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-teal-400/0 to-cyan-400/0 group-hover:from-teal-400/30 group-hover:to-cyan-400/30 transition-all"></div>
          <div className="relative flex items-center justify-center gap-2">
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-transparent border-t-white rounded-full animate-spin"></div>
                Checking...
              </>
            ) : (
              <>
                <span>🛣️</span>
                Check Route Safety
              </>
            )}
          </div>
        </button>
      </div>

      {/* Suggestion Result */}
      {suggestion && (
        <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-cyan-900/20 to-blue-900/20 border-t border-cyan-500/20 space-y-4 animate-fadeInUp">
          {/* Main Suggestion */}
          <div className={`p-4 rounded-xl bg-gradient-to-r ${getSuggestionBgColor()} border-2 ${
            suggestion.suggestion.includes('⚠') ? 'border-yellow-500/40' :
            suggestion.suggestion.includes('✓') ? 'border-cyan-500/40' :
            'border-cyan-500/20'
          } ${getSuggestionColor()}`}>
            <p className="font-semibold leading-relaxed">{suggestion.suggestion}</p>
          </div>

          {/* Unsafe Wards Breakdown */}
          {suggestion.unsafeWards.length > 0 && (
            <div className="animate-slideInRight">
              <p className="text-white/60 text-sm font-bold mb-3 uppercase">Unsafe Area Reports:</p>
              <div className="space-y-2">
                {suggestion.unsafeWards.map((ward) => (
                  <div
                    key={ward.ward}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-red-500/20 to-red-500/10 border-2 border-red-500/40 rounded-xl
                      transform hover:scale-102 transition-transform duration-200"
                  >
                    <span className="text-white/90 font-medium">📍 {ward.ward}</span>
                    <span className="bg-red-500/40 px-3 py-1 rounded-lg text-red-300 text-sm font-bold">
                      {ward.unsafeCount} report{ward.unsafeCount !== 1 ? 's' : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Safe Alternative Suggestion */}
          {suggestion.safeAlternative && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-500/20 to-cyan-500/10 border-2 border-cyan-500/40 animate-slideInLeft" style={{ boxShadow: '0 0 15px rgba(0, 217, 255, 0.2)' }}>
              <p className="text-cyan-300 text-sm font-medium">
                <span className="font-bold">💡 Safer alternative:</span> Consider {suggestion.safeAlternative}
              </p>
            </div>
          )}

          {/* No Unsafe Areas Message */}
          {suggestion.unsafeWards.length === 0 && suggestion.suggestion.includes('✓') && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-500/20 to-green-500/10 border-2 border-cyan-500/40 animate-slideInLeft" style={{ boxShadow: '0 0 15px rgba(0, 217, 255, 0.2)' }}>
              <p className="text-cyan-300 text-sm font-medium">
                ✓ No unsafe area complaints reported on this route
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
