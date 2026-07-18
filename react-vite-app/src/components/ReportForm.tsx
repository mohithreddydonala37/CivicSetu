import { useState, useEffect } from 'react';

import { classifyIssue } from '../lib/tools/classifyIssue';
import { determineAuthority } from '../lib/tools/determineAuthority';
import { createComplaint } from '../lib/tools/createComplaint';
import { checkDuplicate } from '../lib/tools/checkDuplicate';
import { submitToAuthority } from '../lib/tools/submitToAuthority';


interface ClassificationResult {
  category: string;
  severity: string;
  description: string;
}

export default function ReportForm() {
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [ward, setWard] = useState<string>('Ward 1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [classificationResult, setClassificationResult] = useState<ClassificationResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Auto-reset form after success message
  useEffect(() => {
    if (!successMessage) return;
    
    const timer = setTimeout(() => {
      resetForm();
    }, 2000);
    
    return () => clearTimeout(timer);
  }, [successMessage]);


  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const MAX_FILE_SIZE = 5 * 1024 * 1024;
      if (file.size > MAX_FILE_SIZE) {
        setError(`Photo must be under 5MB (you selected ${(file.size / 1024 / 1024).toFixed(1)}MB)`);
        setClassificationResult(null);
        return;
      }

      const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError('Please upload a valid image file (JPEG, PNG, or WebP only)');
        setClassificationResult(null);
        return;
      }

      setPhoto(file);
      setClassificationResult(null);
      setError(null);

      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setPhotoPreview(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGetLocation = () => {
    setLoading(true);
    setError(null);

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLat(position.coords.latitude);
          setLng(position.coords.longitude);
          setLoading(false);
        },
        (err) => {
          setError('Unable to retrieve your location. Please enable location access.');
          setLoading(false);
          console.error(err);
        }
      );
    } else {
      setError('Geolocation is not supported by your browser.');
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!photo) {
      setError('Please upload a photo first.');
      return;
    }

    if (!lat || !lng) {
      setError('Please capture your location first.');
      return;
    }

    setAnalyzing(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const dataUrl = event.target?.result as string;
          const base64String = dataUrl.split(',')[1];

          if (!base64String) {
            throw new Error('Failed to extract base64 data from image');
          }

          const result = await classifyIssue(base64String);
          setClassificationResult(result);
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
          setError(`Classification failed: ${errorMessage}`);
          setAnalyzing(false);
        }
      };
      reader.readAsDataURL(photo);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(`Error processing image: ${errorMessage}`);
      setAnalyzing(false);
    }
  };

  const handleConfirmSubmit = async () => {
    if (!classificationResult || !photo || lat === null || lng === null) {
      setError('Missing required data for submission');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const authority = determineAuthority(ward, classificationResult.category as any);

      console.log('Checking for duplicate complaints...');
      const duplicate = await checkDuplicate(
        lat,
        lng,
        classificationResult.category
      );

      if (duplicate) {
        const duplicateMessage = `Similar complaint already reported nearby (Complaint #${duplicate.id}). Your report has been noted as additional evidence.`;
        console.log('Duplicate complaint found:', {
          duplicateId: duplicate.id,
          distance: 'within 150m',
          category: duplicate.category,
          severity: duplicate.severity,
          description: duplicate.description,
        });
        console.log('New report details:', {
          category: classificationResult.category,
          severity: classificationResult.severity,
          lat,
          lng,
          ward,
        });

        setSuccessMessage(duplicateMessage);
        setSubmitting(false);
        return;

      }

      const complaintData = {
        photo,
        category: classificationResult.category,
        severity: classificationResult.severity,
        description: classificationResult.description,
        lat,
        lng,
        ward,
        department: authority.authority_name,
        department_email: authority.authority_email,
      };

      console.log('No duplicates found. Submitting new complaint with data:', {
        ...complaintData,
        photo: `${complaintData.photo?.name} (${complaintData.photo?.size} bytes)`,
      });

      const result = await createComplaint(complaintData);

      console.log('Complaint created successfully:', result);

      let emailStatus = '';
      try {
        const emailResult = await submitToAuthority({
          ...complaintData,
          id: result.id,
          created_at: result.created_at,
          photo_url: result.photo_url,
        });

        if (emailResult.success) {
          emailStatus = ` & ${emailResult.message}`;
          console.log('Email sent successfully:', emailResult.message);
        } else {
          emailStatus = ` (${emailResult.message})`;
          console.warn('Email notification issue:', emailResult.error);
        }
      } catch (emailErr) {
        console.error('Email submission error:', emailErr);
        emailStatus = ' (Email notification failed - complaint still submitted)';
      }

      setSuccessMessage(`✓ Routed to ${authority.authority_name}${emailStatus}`);
      setSubmitting(false);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error('Complaint submission error:', errorMessage);
      setError(`Submission failed: ${errorMessage}`);
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setPhoto(null);
    setPhotoPreview(null);
    setLat(null);
    setLng(null);
    setWard('Ward 1');
    setClassificationResult(null);
    setError(null);
    setSuccessMessage(null);
    setAnalyzing(false);
    setSubmitting(false);
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      streetlight: 'bg-blue-500/20 border-blue-500/30 text-blue-300 shadow-lg shadow-blue-500/10',
      drainage: 'bg-cyan-500/20 border-cyan-500/30 text-cyan-300 shadow-lg shadow-cyan-500/10',
      road_damage: 'bg-orange-500/20 border-orange-500/30 text-orange-300 shadow-lg shadow-orange-500/10',
      encroachment: 'bg-purple-500/20 border-purple-500/30 text-purple-300 shadow-lg shadow-purple-500/10',
      unsafe_area: 'bg-red-500/20 border-red-500/30 text-red-300 shadow-lg shadow-red-500/10',
      dumping: 'bg-green-500/20 border-green-500/30 text-green-300 shadow-lg shadow-green-500/10',
    };
    return colors[category] || 'bg-white/5 border-white/10 text-white/80';
  };

  const getSeverityColor = (severity: string) => {
    const colors: Record<string, string> = {
      low: 'bg-green-500/20 border-green-500/30 text-green-300 shadow-lg shadow-green-500/10',
      medium: 'bg-yellow-500/20 border-yellow-500/30 text-yellow-300 shadow-lg shadow-yellow-500/10',
      high: 'bg-red-500/20 border-red-500/30 text-red-300 shadow-lg shadow-red-500/10',
    };
    return colors[severity] || 'bg-white/5 border-white/10 text-white/80';
  };

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      streetlight: '💡',
      drainage: '🌊',
      road_damage: '🛣️',
      encroachment: '🚧',
      unsafe_area: '⚠️',
      dumping: '🗑️',
    };
    return icons[category] || '📋';
  };

  const getSeverityIcon = (severity: string) => {
    const icons: Record<string, string> = {
      low: '🟢',
      medium: '🟡',
      high: '🔴',
    };
    return icons[severity] || '⚪';
  };

  const ProgressStep = ({ completed, active, number, label }: { completed: boolean; active: boolean; number: number; label: string }) => (
    <div className="flex flex-col items-center animate-fadeInUp">
      <div className={`
        w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg
        transition-all duration-500 transform shadow-lg
        ${completed ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white scale-110 shadow-emerald-500/50 ring-2 ring-emerald-400/50' : ''}
        ${active && !completed ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white ring-2 ring-cyan-400/50 scale-110 animate-pulse shadow-cyan-500/50' : ''}
        ${!completed && !active ? 'bg-white/10 border border-white/20 text-white/40' : ''}
      `}>
        {completed ? '✓' : number}
      </div>
      <p className={`text-xs mt-2 font-medium transition-colors duration-300 ${
        completed || active ? 'text-white' : 'text-white/40'
      }`}>
        {label}
      </p>
    </div>
  );

  if (successMessage) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="backdrop-blur-2xl bg-gradient-to-br from-white/10 to-white/5 border-2 border-transparent bg-clip-padding rounded-3xl shadow-2xl p-8 sm:p-12 max-w-2xl w-full text-center animate-scaleIn"
          style={{
            backgroundImage: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05)), linear-gradient(135deg, rgba(16,185,129,0.2), rgba(20,184,166,0.1))',
            backgroundClip: 'padding-box, border-box',
            backgroundOrigin: 'padding-box, border-box',
            borderImage: 'linear-gradient(135deg, rgba(16,185,129,0.4), rgba(20,184,166,0.3)) 1',
            boxShadow: '0 25px 50px rgba(16, 185, 129, 0.3)',
          }}>
          <div className="text-6xl sm:text-7xl mb-6 animate-bounce-smooth">✓</div>
          <h1 className="text-4xl sm:text-5xl font-black mb-4 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
            Report Submitted!
          </h1>
          <p className="text-white/90 text-base sm:text-lg mb-6 font-medium leading-relaxed">{successMessage}</p>
          <div className="flex items-center justify-center gap-2 text-white/60 text-sm sm:text-base">
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
              <span className="w-2 h-2 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
              <span className="w-2 h-2 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
            </div>
            <span>Redirecting in 2 seconds...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4 sm:p-8 perspective">
      <div className="w-full max-w-3xl animate-fadeInUp">
        {/* Main Card with Gradient Border and 3D effect */}
        <div className="relative backdrop-blur-2xl rounded-3xl overflow-hidden shadow-2xl transform hover:scale-105 transition-transform duration-300 perspective"
          style={{
            background: 'linear-gradient(135deg, rgba(15,23,42,0.8), rgba(15,23,42,0.6))',
            border: '2px solid transparent',
            backgroundClip: 'padding-box',
            boxShadow: '0 25px 50px rgba(16, 185, 129, 0.15), 0 8px 16px rgba(0,0,0,0.3)',
          }}>
          {/* Gradient Border Effect */}
          <div className="absolute inset-0 rounded-3xl opacity-100 blur-3xl -z-10"
            style={{
              background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(20,184,166,0.1), rgba(168,85,247,0.2))',
            }}></div>
          
          <div className="relative p-8 sm:p-12 border-2 border-cyan-500/30 rounded-3xl">
            {/* Header */}
            <div className="mb-12 text-center animate-slideInLeft">
              <h1 className="text-4xl sm:text-5xl font-black mb-3 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-400">
                Report an Issue
              </h1>
              <p className="text-white/60 text-sm sm:text-base font-medium">Help us improve your city with just a few clicks</p>
            </div>

            {/* Progress Indicator */}
            {!classificationResult && (
              <div className="mb-12 flex justify-between items-center relative">
                <div className="absolute top-6 left-0 right-0 h-1 bg-white/10 -z-10 rounded-full"></div>
                <div className={`absolute top-6 left-0 h-1 bg-gradient-to-r from-cyan-500 to-emerald-500 -z-10 rounded-full transition-all duration-500`}
                  style={{ 
                    width: lat && lng ? '100%' : photo ? '33%' : '0%'
                  }}></div>
                <ProgressStep completed={!!photo} active={!photo} number={1} label="Photo" />
                <ProgressStep completed={!!lat && !!lng} active={!!photo && !lat} number={2} label="Location" />
                <ProgressStep completed={!!classificationResult} active={!classificationResult && !!photo && !!lat && !!lng} number={3} label="Analyze" />
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
              {/* Photo Upload Section */}
              <div className="group animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-2xl">📷</div>
                  <label className="block text-white/90 font-bold text-lg">
                    Upload Photo
                  </label>
                  {photo && <span className="ml-auto text-emerald-400 font-semibold text-sm animate-pulse">✓ Captured</span>}
                </div>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoChange}
                    disabled={analyzing}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="
                    relative block w-full p-6 border-2 border-dashed border-cyan-500/40 rounded-2xl
                    bg-gradient-to-br from-cyan-500/10 to-emerald-500/10
                    hover:border-cyan-500/60 hover:from-cyan-500/20 hover:to-emerald-500/20
                    transition-all duration-300 text-center cursor-pointer
                    hover:shadow-lg hover:shadow-cyan-500/30 transform hover:scale-102 active:scale-98
                  ">
                    <div className="text-4xl mb-2">📸</div>
                    <p className="text-white/80 font-semibold mb-1">Drop your photo here</p>
                    <p className="text-white/50 text-sm">or click to browse (Max 5MB)</p>
                  </div>
                </div>
              </div>

              {/* Photo Preview */}
              {photoPreview && (
                <div className="mt-6 animate-slideInRight">
                  <p className="text-white/80 font-semibold mb-3 text-sm">Photo Preview</p>
                  <div className="relative rounded-2xl overflow-hidden border-2 border-cyan-500/30 shadow-xl shadow-cyan-500/10 group hover-lift">
                    <img
                      src={photoPreview}
                      alt="Preview"
                      className="w-full h-72 object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                  <p className="text-white/50 text-xs mt-3">
                    📁 {photo?.name} • {(photo?.size ? photo.size / 1024 : 0).toFixed(1)} KB
                  </p>
                </div>
              )}

              {/* Location Section */}
              <div className="pt-6 border-t border-cyan-500/20 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-2xl">📍</div>
                  <label className="block text-white/90 font-bold text-lg">
                    Location
                  </label>
                  {lat && lng && <span className="ml-auto text-emerald-400 font-semibold text-sm animate-pulse">✓ Captured</span>}
                </div>
                <button
                  type="button"
                  onClick={handleGetLocation}
                  disabled={loading || analyzing}
                  className="w-full group relative overflow-hidden rounded-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:scale-100 disabled:opacity-60 shadow-lg hover:shadow-xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-emerald-500 opacity-100 group-hover:opacity-110 transition-opacity"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-emerald-400 opacity-0 group-hover:opacity-50 blur-xl transition-opacity"></div>
                  <div className="relative bg-gradient-to-r from-cyan-600 to-emerald-600 text-white font-bold py-4 px-6 text-lg flex items-center justify-center gap-2">
                    <span className="text-xl">{loading ? '⏳' : '📍'}</span>
                    {loading ? 'Getting Location...' : 'Get My Location'}
                  </div>
                </button>

                {lat && lng && (
                  <div className="mt-5 p-5 bg-gradient-to-br from-emerald-500/20 to-cyan-500/10 border-2 border-emerald-500/40 rounded-2xl animate-slideInRight shadow-lg shadow-emerald-500/10">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-white/70 font-medium">📐 Latitude</span>
                        <span className="text-emerald-400 font-mono text-sm font-bold">{lat.toFixed(6)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-white/70 font-medium">🌍 Longitude</span>
                        <span className="text-emerald-400 font-mono text-sm font-bold">{lng.toFixed(6)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-6 border-t border-cyan-500/20 animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
                <button
                  type="submit"
                  disabled={analyzing || !photo || !lat || !lng}
                  className="w-full group relative overflow-hidden rounded-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:scale-100 disabled:opacity-60 shadow-lg hover:shadow-xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 opacity-100 group-hover:opacity-110 transition-opacity"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 opacity-0 group-hover:opacity-50 blur-xl transition-opacity"></div>
                  <div className="relative bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-4 px-6 text-lg flex items-center justify-center gap-2">
                    <span className="text-xl">{analyzing ? '⚙️' : '✨'}</span>
                    {analyzing ? 'Analyzing photo...' : 'Analyze with AI'}
                  </div>
                </button>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-5 bg-gradient-to-br from-red-500/20 to-rose-500/10 border-2 border-red-500/40 rounded-2xl animate-slideInRight shadow-lg shadow-red-500/10">
                  <div className="flex gap-3">
                    <span className="text-2xl">🚨</span>
                    <div className="flex-1">
                      <p className="text-red-300 text-sm font-medium">{error}</p>
                      {analyzing && (
                        <button
                          type="button"
                          onClick={() => {
                            setAnalyzing(false);
                            setError(null);
                          }}
                          className="mt-3 text-red-300 underline text-xs hover:text-red-200 transition-colors font-semibold"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Status Summary */}
              {!classificationResult && (
                <div className="pt-4 px-4 py-5 bg-white/5 border border-white/10 rounded-xl space-y-2 animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
                  <p className="flex items-center gap-2 text-white/70 text-sm font-medium">
                    <span className={photo ? 'text-emerald-400 animate-pulse' : 'text-white/40'}>
                      {photo ? '✓' : '○'}
                    </span>
                    Photo: {photo ? <span className="text-emerald-400 font-semibold">Selected</span> : 'Not selected'}
                  </p>
                  <p className="flex items-center gap-2 text-white/70 text-sm font-medium">
                    <span className={lat && lng ? 'text-emerald-400 animate-pulse' : 'text-white/40'}>
                      {lat && lng ? '✓' : '○'}
                    </span>
                    Location: {lat && lng ? <span className="text-emerald-400 font-semibold">Captured</span> : 'Not captured'}
                  </p>
                  <p className="flex items-center gap-2 text-white/70 text-sm font-medium">
                    <span className={classificationResult ? 'text-emerald-400' : 'text-white/40'}>
                      {classificationResult ? '✓' : '○'}
                    </span>
                    Classification: {classificationResult ? <span className="text-emerald-400 font-semibold">Completed</span> : 'Pending'}
                  </p>
                </div>
              )}
            </form>

            {/* Classification Result Card */}
            {classificationResult && (
              <div className="mt-10 pt-10 border-t-2 border-cyan-500/20 animate-slideInRight">
                <h2 className="text-3xl font-black mb-8 text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
                  🤖 AI Classification Result
                </h2>

                <div className="space-y-6">
                  {/* Category */}
                  <div className="group">
                    <p className="text-white/60 text-xs font-bold mb-3 uppercase tracking-wide">📂 Category</p>
                    <div className={`
                      ${getCategoryColor(classificationResult.category)}
                      border-2 rounded-2xl p-5 text-center font-bold capitalize
                      transform transition-all duration-300 group-hover:scale-105
                      shadow-lg group-hover:shadow-xl
                    `}>
                      <span className="text-2xl mr-2">{getCategoryIcon(classificationResult.category)}</span>
                      {classificationResult.category.replace(/_/g, ' ')}
                    </div>
                  </div>

                  {/* Severity */}
                  <div className="group">
                    <p className="text-white/60 text-xs font-bold mb-3 uppercase tracking-wide">⚡ Severity</p>
                    <div className={`
                      ${getSeverityColor(classificationResult.severity)}
                      border-2 rounded-2xl p-5 text-center font-bold capitalize
                      transform transition-all duration-300 group-hover:scale-105
                      shadow-lg group-hover:shadow-xl
                    `}>
                      <span className="text-2xl mr-2">{getSeverityIcon(classificationResult.severity)}</span>
                      {classificationResult.severity}
                    </div>
                  </div>

                  {/* Description */}
                  <div className="group">
                    <p className="text-white/60 text-xs font-bold mb-3 uppercase tracking-wide">📝 Description</p>
                    <div className="bg-gradient-to-br from-white/10 to-white/5 border-2 border-white/20 rounded-2xl p-5 group-hover:border-cyan-500/40 transition-all duration-300 shadow-lg">
                      <p className="text-white/90 leading-relaxed">{classificationResult.description}</p>
                    </div>
                  </div>

                  {/* Ward Selection */}
                  <div className="group">
                    <p className="text-white/60 text-xs font-bold mb-3 uppercase tracking-wide">🏘️ Ward</p>
                    <select
                      value={ward}
                      onChange={(e) => setWard(e.target.value)}
                      disabled={submitting}
                      className="w-full bg-gradient-to-r from-white/10 to-white/5 border-2 border-white/20 rounded-2xl p-4
                        text-white/90 focus:border-cyan-400 focus:outline-none
                        focus:ring-2 focus:ring-cyan-400/50 transition-all duration-300
                        disabled:opacity-50 disabled:cursor-not-allowed font-medium group-hover:border-cyan-500/40
                        hover:shadow-lg"
                    >
                      {Array.from({ length: 15 }, (_, i) => {
                        const wardNum = i + 1;
                        return (
                          <option key={wardNum} value={`Ward ${wardNum}`}>
                            Ward {wardNum}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* Location Info */}
                  <div className="group">
                    <p className="text-white/60 text-xs font-bold mb-3 uppercase tracking-wide">📍 Location Coordinates</p>
                    <div className="bg-gradient-to-br from-white/10 to-white/5 border-2 border-white/20 rounded-2xl p-5 group-hover:border-cyan-500/40 transition-all duration-300 shadow-lg">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-white/70 font-medium text-sm">📐 Latitude</span>
                          <span className="text-cyan-400 font-mono text-sm font-bold">{lat?.toFixed(6)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-white/70 font-medium text-sm">🌍 Longitude</span>
                          <span className="text-cyan-400 font-mono text-sm font-bold">{lng?.toFixed(6)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Confirm Button */}
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={handleConfirmSubmit}
                      disabled={submitting}
                      className="group relative overflow-hidden rounded-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:scale-100 disabled:opacity-60 col-span-1 sm:col-span-2 shadow-lg hover:shadow-xl"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-cyan-500 opacity-100 group-hover:opacity-110 transition-opacity"></div>
                      <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-cyan-400 opacity-0 group-hover:opacity-50 blur-xl transition-opacity"></div>
                      <div className="relative bg-gradient-to-r from-emerald-600 to-cyan-600 text-white font-bold py-4 px-6 text-lg flex items-center justify-center gap-2">
                        <span>{submitting ? '⏳' : '🚀'}</span>
                        {submitting ? 'Submitting...' : 'Confirm & Submit Report'}
                      </div>
                    </button>

                    {/* Edit Button */}
                    <button
                      type="button"
                      onClick={() => {
                        setClassificationResult(null);
                      }}
                      disabled={submitting}
                      className="col-span-1 sm:col-span-2 group relative overflow-hidden rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-white/10 opacity-100 group-hover:opacity-110 transition-opacity"></div>
                      <div className="relative border-2 border-white/30 group-hover:border-white/50 text-white/80 group-hover:text-white font-bold py-3 px-6 text-base flex items-center justify-center gap-2 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
                        <span>✏️</span>
                        Edit & Re-Analyze
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
