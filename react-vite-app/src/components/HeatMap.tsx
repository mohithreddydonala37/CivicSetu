import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import L from 'leaflet';
import supabase from '../lib/supabase';

// Fix for Leaflet default icon not loading in Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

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
  created_at: string;
}

export default function HeatMap() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Hyderabad center coordinates
  const HYDERABAD_CENTER: [number, number] = [17.385, 78.4867];

  useEffect(() => {
    fetchComplaints();
  }, []);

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
        setComplaints(data as Complaint[]);
        console.log(`Fetched ${data.length} complaints for map`);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      console.error('Error fetching complaints:', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string): string => {
    switch (severity) {
      case 'low':
        return '#22c55e'; // Green
      case 'medium':
        return '#f97316'; // Orange
      case 'high':
        return '#ef4444'; // Red
      default:
        return '#9ca3af'; // Gray
    }
  };

  const getSeverityLabel = (severity: string): string => {
    return severity.charAt(0).toUpperCase() + severity.slice(1);
  };

  const getCategoryLabel = (category: string): string => {
    return category.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const pendingCount = complaints.filter((complaint) => {
    const status = String(complaint.status || '').toLowerCase();
    return status === 'open' || status === 'in_progress' || status === 'escalated';
  }).length;

  const completedCount = complaints.filter((complaint) => {
    const status = String(complaint.status || '').toLowerCase();
    return status === 'resolved';
  }).length;

  if (loading) {
    return (
      <div className="h-96 w-full flex items-center justify-center bg-gradient-to-br from-slate-950 to-blue-950 border border-cyan-500/20 rounded-2xl">
        <div className="text-center">
          <div className="relative w-12 h-12 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-cyan-400 border-r-cyan-400 animate-spin"></div>
          </div>
          <p className="text-white/60 font-medium">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full rounded-2xl overflow-hidden border-2 border-cyan-500/40 shadow-2xl animate-fadeInUp" style={{ boxShadow: '0 0 20px rgba(0, 217, 255, 0.2)' }}>
      {error ? (
        <div className="h-96 w-full flex items-center justify-center bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/30">
          <p className="text-red-300 text-center px-4 font-medium">
            Error loading map: {error}
          </p>
        </div>
      ) : (
        <MapContainer center={HYDERABAD_CENTER} zoom={13} className="h-96 w-full">
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; CartoDB contributors'
          />

          {complaints.map((complaint) => (
            <CircleMarker
              key={complaint.id}
              center={[complaint.lat, complaint.lng]}
              radius={8}
              pathOptions={{
                fillColor: getSeverityColor(complaint.severity),
                fillOpacity: 0.8,
                color: getSeverityColor(complaint.severity),
                weight: 3,
                opacity: 1,
              }}
            >
              <Popup>
                <div className="text-sm">
                  <div className="font-bold mb-2 text-white">{getCategoryLabel(complaint.category)}</div>
                  <div className="mb-1 text-white/80">
                    <span className="font-semibold">Status:</span>{' '}
                    <span className="text-xs px-2 py-1 rounded bg-white/20 ml-1">
                      {String(complaint.status).replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="mb-1 text-white/80">
                    <span className="font-semibold">Severity:</span>{' '}
                    <span className="text-xs px-2 py-1 rounded bg-white/20 ml-1">
                      {getSeverityLabel(complaint.severity)}
                    </span>
                  </div>
                  <div className="mb-1 text-white/80">
                    <span className="font-semibold">Description:</span> {complaint.description}
                  </div>
                  <div className="mb-1 text-white/80">
                    <span className="font-semibold">Ward:</span> {complaint.ward}
                  </div>
                  <div className="mb-1 text-white/80">
                    <span className="font-semibold">Department:</span> {complaint.department}
                  </div>
                  <div className="text-xs text-gray-400 mt-2">
                    ID: {String(complaint.id).substring(0, 8)}...
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      )}

      <div className="bg-gradient-to-r from-cyan-900/20 to-blue-900/20 border-t border-cyan-500/20 p-4 backdrop-blur-sm">
        <div className="flex gap-6 justify-center text-white/60 text-sm flex-wrap flex-wrap">
          <div className="flex items-center gap-2 hover:text-white/80 transition-colors">
            <div
              className="w-4 h-4 rounded-full shadow-lg"
              style={{ backgroundColor: '#22c55e' }}
            />
            <span className="font-medium">Low</span>
          </div>
          <div className="flex items-center gap-2 hover:text-white/80 transition-colors">
            <div
              className="w-4 h-4 rounded-full shadow-lg"
              style={{ backgroundColor: '#f97316' }}
            />
            <span className="font-medium">Medium</span>
          </div>
          <div className="flex items-center gap-2 hover:text-white/80 transition-colors">
            <div
              className="w-4 h-4 rounded-full shadow-lg"
              style={{ backgroundColor: '#ef4444' }}
            />
            <span className="font-medium">High</span>
          </div>
          <div className="ml-6 text-white/60 font-mono text-xs">
            Total: {complaints.length} • Pending: {pendingCount} • Completed: {completedCount}
          </div>
        </div>
      </div>
    </div>
  );
}
