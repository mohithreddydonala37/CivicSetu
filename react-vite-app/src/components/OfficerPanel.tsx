import { useState, useEffect, useRef } from 'react';
import supabase from '../lib/supabase';
import { runEscalationCheck } from '../lib/tools/escalationAgent';
import LoadingSpinner from './LoadingSpinner';

interface Complaint {
  id: string;
  category: string;
  severity: string;
  description: string;
  photo_url: string;
  lat: number;
  lng: number;
  ward: string;
  status: string;
  department: string;
  department_email: string;
  created_at: string;
}

interface CardState {
  transform3D: string;
  shadow: string;
}

export default function OfficerPanel() {
  // ============================================
  // ALL HOOKS AT THE TOP - CRITICAL!
  // Must be called unconditionally every render
  // ============================================
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [runningEscalation, setRunningEscalation] = useState(false);
  const [escalationMessage, setEscalationMessage] = useState<string | null>(null);
  const [cardStates, setCardStates] = useState<Record<string, CardState>>({});

  // Refs for card elements
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    fetchComplaints();
  }, []);

  useEffect(() => {
    if (!escalationMessage) return;
    const timer = setTimeout(() => {
      setEscalationMessage(null);
    }, 5000);
    return () => clearTimeout(timer);
  }, [escalationMessage]);

  // ============================================
  // ALL FUNCTIONS AFTER HOOKS
  // ============================================
  const fetchComplaints = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw new Error(`Failed to fetch complaints: ${fetchError.message}`);
      }

      if (data) {
        console.log('Fetched complaints with photo_url:', data.map(c => ({ id: c.id, photo_url: c.photo_url })));
        setComplaints(data as Complaint[]);
        console.log(`Fetched ${data.length} complaints`);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      console.error('Error fetching complaints:', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (complaintId: string, newStatus: string) => {
    setUpdatingId(complaintId);

    try {
      const { error: updateError } = await supabase
        .from('complaints')
        .update({ status: newStatus })
        .eq('id', complaintId);

      if (updateError) {
        throw new Error(`Failed to update complaint: ${updateError.message}`);
      }

      console.log(`Updated complaint ${complaintId} status to ${newStatus}`);
      await fetchComplaints();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error('Error updating complaint:', errorMessage);
      setError(errorMessage);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleEscalationCheck = async () => {
    setRunningEscalation(true);
    setEscalationMessage(null);
    setError(null);

    try {
      const result = await runEscalationCheck();

      if (result.escalatedCount > 0) {
        setEscalationMessage(
          `✓ Escalation check complete: ${result.escalatedCount} complaint${result.escalatedCount !== 1 ? 's' : ''
          } escalated to management.`
        );
      } else {
        setEscalationMessage('✓ Escalation check complete: No complaints needed escalation.');
      }

      console.log('Escalation check result:', result);
      await fetchComplaints();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error('Error running escalation check:', errorMessage);
      setError(`Escalation check failed: ${errorMessage}`);
    } finally {
      setRunningEscalation(false);
    }
  };

  const getSeverityColor = (severity: string | null | undefined): string => {
    const sev = String(severity || '').toLowerCase();
    switch (sev) {
      case 'low':
        return 'bg-green-500/20 border-green-500/30 text-green-300 shadow-lg shadow-green-500/10';
      case 'medium':
        return 'bg-yellow-500/20 border-yellow-500/30 text-yellow-300 shadow-lg shadow-yellow-500/10';
      case 'high':
        return 'bg-red-500/20 border-red-500/30 text-red-300 shadow-lg shadow-red-500/10';
      default:
        return 'bg-cyan-900/20 border-cyan-500/20 text-white/80';
    }
  };

  const getStatusColor = (status: string | null | undefined): string => {
    const stat = String(status || '').toLowerCase();
    switch (stat) {
      case 'open':
        return 'bg-blue-500/20 border-blue-500/30 text-blue-300 shadow-lg shadow-blue-500/10';
      case 'in_progress':
        return 'bg-purple-500/20 border-purple-500/30 text-purple-300 shadow-lg shadow-purple-500/10';
      case 'resolved':
        return 'bg-green-500/20 border-green-500/30 text-green-300 shadow-lg shadow-green-500/10';
      case 'escalated':
        return 'bg-violet-500/20 border-violet-500/30 text-violet-300 shadow-lg shadow-violet-500/10';
      default:
        return 'bg-cyan-900/20 border-cyan-500/20 text-white/80';
    }
  };

  const getCategoryLabel = (category: string | null | undefined): string => {
    const categoryStr = String(category || '');
    return categoryStr.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const getStatusLabel = (status: string | null | undefined): string => {
    const statusStr = String(status || '');
    return statusStr.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const getCategoryColor = (category: string | null | undefined): string => {
    const cat = String(category || '').toLowerCase();
    switch (cat) {
      case 'streetlight':
        return 'bg-gradient-to-br from-yellow-900 to-yellow-700';
      case 'drainage':
        return 'bg-gradient-to-br from-blue-900 to-blue-700';
      case 'road_damage':
        return 'bg-gradient-to-br from-orange-900 to-orange-700';
      case 'dumping':
        return 'bg-gradient-to-br from-green-900 to-green-700';
      case 'unsafe_area':
        return 'bg-gradient-to-br from-red-900 to-red-700';
      case 'encroachment':
        return 'bg-gradient-to-br from-purple-900 to-purple-700';
      default:
        return 'bg-gradient-to-br from-gray-700 to-gray-900';
    }
  };

  const formatDate = (dateString: string | Date | null | undefined): string => {
    if (!dateString) return 'Unknown date';
    const date = new Date(String(dateString));
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const handleCardMouseMove = (complaintId: string, e: React.MouseEvent<HTMLDivElement>) => {
    const cardRef = cardRefs.current[complaintId];
    if (!cardRef) return;
    const rect = cardRef.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const rotateX = ((e.clientY - centerY) / rect.height) * 8;
    const rotateY = ((centerX - e.clientX) / rect.width) * 8;

    setCardStates(prev => ({
      ...prev,
      [complaintId]: {
        transform3D: `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`,
        shadow: 'shadow-2xl shadow-cyan-500/40',
      },
    }));
  };

  const handleCardMouseLeave = (complaintId: string) => {
    setCardStates(prev => ({
      ...prev,
      [complaintId]: {
        transform3D: 'perspective(1200px) rotateX(0) rotateY(0) translateZ(0)',
        shadow: 'shadow-2xl shadow-black/20',
      },
    }));
  };

  const pendingCount = complaints.filter((complaint) => {
    const status = String(complaint.status || '').toLowerCase();
    return status === 'open' || status === 'in_progress' || status === 'escalated';
  }).length;

  const completedCount = complaints.filter((complaint) => {
    const status = String(complaint.status || '').toLowerCase();
    return status === 'resolved';
  }).length;

  // ============================================
  // RENDER - Always returns JSX, never early return
  // ============================================
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
        <div className="backdrop-blur-xl bg-gradient-to-br from-cyan-900/20 to-blue-900/20 border-2 border-cyan-500/40 rounded-2xl shadow-2xl p-6 sm:p-8 max-w-2xl w-full text-center animate-scaleIn" style={{ boxShadow: '0 0 20px rgba(0, 217, 255, 0.1)' }}>
          <LoadingSpinner />
          <p className="text-white/60 text-base sm:text-lg mt-4">Loading complaints...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-8 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 relative overflow-hidden">
      {/* Background animation */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-cyan-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
        <div className="absolute top-1/2 right-1/4 w-72 h-72 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="max-w-6xl mx-auto relative">
        <div className="mb-6 sm:mb-8 animate-fadeInUp">
          <h1 className="text-3xl sm:text-5xl font-bold mb-2 text-center bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent">
            Officer Panel
          </h1>
          <p className="text-white/60 text-base sm:text-lg text-center">
            Showing {complaints.length} total complaints • {pendingCount} pending • {completedCount} completed
          </p>
        </div>

        <div className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-fadeInUp">
          <div className="backdrop-blur-xl bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-4 text-center">
            <p className="text-white/60 text-xs uppercase tracking-[0.25em]">Total</p>
            <p className="text-2xl font-bold text-white mt-1">{complaints.length}</p>
          </div>
          <div className="backdrop-blur-xl bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-center">
            <p className="text-white/60 text-xs uppercase tracking-[0.25em]">Pending</p>
            <p className="text-2xl font-bold text-amber-300 mt-1">{pendingCount}</p>
          </div>
          <div className="backdrop-blur-xl bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 text-center">
            <p className="text-white/60 text-xs uppercase tracking-[0.25em]">Completed</p>
            <p className="text-2xl font-bold text-emerald-300 mt-1">{completedCount}</p>
          </div>
        </div>

        {escalationMessage && (
          <div className="mb-6 p-4 sm:p-5 backdrop-blur-xl bg-cyan-500/20 border-2 border-cyan-500/40 rounded-2xl animate-slideInLeft shadow-lg shadow-cyan-500/20">
            <p className="text-cyan-300 text-sm sm:text-base font-medium flex items-center gap-2">
              <span>✓</span>
              {escalationMessage}
            </p>
          </div>
        )}

        <div className="mb-6 flex justify-center animate-fadeInUp">
          <button
            onClick={handleEscalationCheck}
            disabled={runningEscalation}
            className="relative group overflow-hidden rounded-xl
              text-white font-semibold py-3 sm:py-4 px-6 sm:px-8 text-sm sm:text-base
              transform hover:scale-105 active:scale-95 transition-all duration-200
              disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100
              backdrop-blur-xl border-2 border-indigo-500/40 shadow-lg hover:shadow-xl
              hover:shadow-indigo-500/30"
            style={{
              background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.2), rgba(99, 102, 241, 0.2))',
            }}>
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-indigo-600 opacity-0 group-hover:opacity-20 transition-opacity"></div>
            <div className="relative flex items-center justify-center gap-2">
              {runningEscalation && <div className="w-4 h-4 border-2 border-transparent border-t-white rounded-full animate-spin"></div>}
              {runningEscalation ? 'Running Escalation Check...' : 'Run Daily Agent Check'}
            </div>
          </button>
        </div>

        {error && (
          <div className="mb-6 p-5 backdrop-blur-xl bg-red-500/20 border-2 border-red-500/40 rounded-2xl animate-slideInRight shadow-lg shadow-red-500/20">
            <p className="text-red-300 font-medium">⚠️ {error}</p>
          </div>
        )}

        {complaints.length === 0 ? (
          <div className="backdrop-blur-xl bg-gradient-to-br from-cyan-900/20 to-slate-900/50 border-2 border-cyan-500/20 rounded-2xl shadow-2xl p-12 text-center animate-fadeInUp">
            <p className="text-white/60 text-lg font-medium">No complaints at the moment.</p>
            <p className="text-white/40 text-sm mt-2">All complaints have been resolved! 🎉</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 perspective">
            {complaints.map((complaint, index) => {
              const cardState = cardStates[complaint.id] || {
                transform3D: 'rotateX(0) rotateY(0) translateZ(0)',
                shadow: 'shadow-2xl shadow-black/20',
              };

              return (
                <div
                  key={complaint.id}
                  ref={(el) => {
                    if (el) {
                      cardRefs.current[complaint.id] = el;
                    }
                  }}
                  onMouseMove={(e) => handleCardMouseMove(complaint.id, e)}
                  onMouseLeave={() => handleCardMouseLeave(complaint.id)}
                  className={`backdrop-blur-xl bg-gradient-to-br from-cyan-900/20 to-slate-900/50 border-2 border-cyan-500/20 rounded-2xl 
                    overflow-hidden hover:border-cyan-500/50 
                    transition-all duration-300 will-change-transform transform-gpu
                    animate-fadeInUp ${cardState.shadow}`}
                  style={{
                    animationDelay: `${index * 0.05}s`,
                    transform: cardState.transform3D,
                  }}>

                  {/* Photo Section */}
                  <div className="h-40 sm:h-48 w-full overflow-hidden bg-gradient-to-br from-cyan-900/20 to-slate-900/30 border-b border-cyan-500/20 flex items-center justify-center perspective">
                    {complaint.photo_url ? (
                      <img
                        src={complaint.photo_url}
                        alt={complaint.category}
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-300 transform-gpu"
                        onError={(e) => {
                          console.log(`Image failed to load: ${complaint.photo_url}`);
                          (e.target as HTMLImageElement).src =
                            'https://via.placeholder.com/400x300?text=Image+Not+Available';
                        }}
                      />
                    ) : (
                      <div className={`w-full h-full flex items-center justify-center text-center p-4 ${getCategoryColor(complaint.category)}`}>
                        <div>
                          <p className="text-white/90 text-sm font-semibold">{String(complaint.category).replace(/_/g, ' ').toUpperCase()}</p>
                          <p className="text-white/60 text-xs mt-1">No photo available</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Content Section */}
                  <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                    <div className="flex gap-2 sm:gap-3">
                      <div className="flex-1">
                        <p className="text-white/60 text-xs font-bold mb-2 uppercase">Category</p>
                        <div className="bg-cyan-900/20 border border-cyan-500/20 rounded-lg p-3 text-center hover:border-cyan-500/40 transition-all">
                          <p className="text-white/80 font-semibold text-sm">
                            {getCategoryLabel(complaint.category)}
                          </p>
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="text-white/60 text-xs font-bold mb-2 uppercase">Severity</p>
                        <div className={`${getSeverityColor(complaint.severity)} border-2 rounded-lg p-3 text-center font-semibold text-sm capitalize`}>
                          {complaint.severity}
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="text-white/60 text-xs font-bold mb-2 uppercase">Status</p>
                        <div className={`${getStatusColor(complaint.status)} border-2 rounded-lg p-3 text-center font-semibold text-sm`}>
                          {getStatusLabel(complaint.status)}
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="text-white/60 text-xs font-bold mb-2 uppercase">Description</p>
                      <p className="text-white/80 bg-cyan-900/20 border border-cyan-500/20 rounded-lg p-3 text-sm leading-relaxed">
                        {complaint.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-white/60 text-xs font-bold mb-2 uppercase">Ward</p>
                        <p className="text-white/80 bg-cyan-900/20 border border-cyan-500/20 rounded-lg p-3 text-center text-sm font-medium">
                          {complaint.ward}
                        </p>
                      </div>
                      <div>
                        <p className="text-white/60 text-xs font-bold mb-2 uppercase">Coordinates</p>
                        <p className="text-white/80 bg-cyan-900/20 border border-cyan-500/20 rounded-lg p-3 text-center font-mono text-xs">
                          {complaint.lat.toFixed(4)}, {complaint.lng.toFixed(4)}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-white/60 text-xs font-bold mb-2 uppercase">Assigned Department</p>
                      <div className="bg-gradient-to-r from-cyan-500/20 to-cyan-500/10 border-2 border-cyan-500/40 rounded-lg p-3">
                        <p className="text-cyan-300 font-semibold text-sm">
                          {complaint.department}
                        </p>
                        <p className="text-white/40 text-xs mt-1">{complaint.department_email}</p>
                      </div>
                    </div>

                    <p className="text-white/40 text-xs text-center border-t border-cyan-500/20 pt-3">
                      📅 {formatDate(complaint.created_at)}
                    </p>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <button
                        onClick={() => updateStatus(complaint.id, 'in_progress')}
                        disabled={updatingId === complaint.id || complaint.status === 'in_progress'}
                        className="group relative overflow-hidden rounded-lg transition-all duration-200 
                          transform hover:scale-105 active:scale-95 disabled:scale-100 disabled:opacity-60
                          text-white font-semibold py-2 px-4 text-sm"
                        style={{
                          background: updatingId === complaint.id || complaint.status === 'in_progress'
                            ? 'rgba(147, 112, 219, 0.3)'
                            : 'linear-gradient(135deg, rgba(147, 112, 219, 0.6), rgba(126, 34, 206, 0.6))',
                        }}>
                        <div className="relative flex items-center justify-center gap-2">
                          {updatingId === complaint.id ? (
                            <>
                              <div className="w-3 h-3 border-2 border-transparent border-t-white rounded-full animate-spin"></div>
                              Updating...
                            </>
                          ) : (
                            '⏳ In Progress'
                          )}
                        </div>
                      </button>
                      <button
                        onClick={() => updateStatus(complaint.id, 'resolved')}
                        disabled={updatingId === complaint.id}
                        className="group relative overflow-hidden rounded-lg transition-all duration-200 
                          transform hover:scale-105 active:scale-95 disabled:scale-100 disabled:opacity-60
                          text-white font-semibold py-2 px-4 text-sm"
                        style={{
                          background: updatingId === complaint.id
                            ? 'rgba(34, 197, 94, 0.3)'
                            : 'linear-gradient(135deg, rgba(34, 197, 94, 0.6), rgba(22, 163, 74, 0.6))',
                        }}>
                        <div className="relative flex items-center justify-center gap-2">
                          {updatingId === complaint.id ? (
                            <>
                              <div className="w-3 h-3 border-2 border-transparent border-t-white rounded-full animate-spin"></div>
                              Updating...
                            </>
                          ) : (
                            '✓ Resolved'
                          )}
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
