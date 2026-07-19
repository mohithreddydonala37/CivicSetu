import { useState } from 'react';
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

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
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
      // Read photo as base64 and strip data URL prefix
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const dataUrl = event.target?.result as string;
          // Strip "data:image/jpeg;base64," prefix to keep only base64 string
          const base64String = dataUrl.split(',')[1];

          if (!base64String) {
            throw new Error('Failed to extract base64 data from image');
          }

          // Call classifyIssue with base64 string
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
      // Determine authority based on ward and category
      const authority = determineAuthority(ward, classificationResult.category as any);

      // Check for duplicate complaints nearby
      console.log('Checking for duplicate complaints...');
      const duplicate = await checkDuplicate(
        lat,
        lng,
        classificationResult.category
      );

      if (duplicate) {
        // Duplicate found - note it as additional evidence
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

        // Show duplicate message and reset form
        setSuccessMessage(duplicateMessage);
        setSubmitting(false);

        // Reset form after 2 seconds
        setTimeout(() => {
          resetForm();
        }, 2000);
        return;
      }

      // No duplicate - proceed with normal complaint creation
      // Prepare complaint data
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

      // Log data for debugging
      console.log('No duplicates found. Submitting new complaint with data:', {
        ...complaintData,
        photo: `${complaintData.photo?.name} (${complaintData.photo?.size} bytes)`,
      });

      // Create complaint with all collected data
      const result = await createComplaint(complaintData);

      console.log('Complaint created successfully:', result);

      // Send email to authority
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

      // Show success message
      setSuccessMessage(`✓ Routed to ${authority.authority_name}${emailStatus}`);
      setSubmitting(false);

      // Reset form after 2 seconds
      setTimeout(() => {
        resetForm();
      }, 2000);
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
      streetlight: 'bg-blue-500/20 border-blue-500/30 text-blue-300',
      drainage: 'bg-cyan-500/20 border-cyan-500/30 text-cyan-300',
      road_damage: 'bg-orange-500/20 border-orange-500/30 text-orange-300',
      encroachment: 'bg-purple-500/20 border-purple-500/30 text-purple-300',
      unsafe_area: 'bg-red-500/20 border-red-500/30 text-red-300',
      dumping: 'bg-green-500/20 border-green-500/30 text-green-300',
    };
    return colors[category] || 'bg-white/5 border-white/10 text-white/80';
  };

  const getSeverityColor = (severity: string) => {
    const colors: Record<string, string> = {
      low: 'bg-green-500/20 border-green-500/30 text-green-300',
      medium: 'bg-yellow-500/20 border-yellow-500/30 text-yellow-300',
      high: 'bg-red-500/20 border-red-500/30 text-red-300',
    };
    return colors[severity] || 'bg-white/5 border-white/10 text-white/80';
  };

  if (successMessage) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl shadow-2xl p-8 max-w-2xl w-full text-center">
          <div className="text-5xl mb-4">✓</div>
          <h1 className="text-4xl font-bold mb-4 text-teal-400">Report Submitted</h1>
          <p className="text-white/80 text-lg mb-6">{successMessage}</p>
          <p className="text-white/60">Redirecting in 2 seconds...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl shadow-2xl p-8 max-w-2xl w-full">
        <h1 className="text-4xl font-bold mb-8 text-center">Submit a Report</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Photo Upload */}
          <div>
            <label className="block text-white/80 font-medium mb-3">
              Upload Photo
            </label>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoChange}
              disabled={analyzing}
              className="block w-full text-sm text-white/60
                file:mr-4 file:py-2 file:px-4 file:rounded-lg
                file:border-0 file:text-sm file:font-semibold
                file:bg-teal-500 file:text-white
                hover:file:bg-teal-600 file:cursor-pointer
                file:transition-colors disabled:opacity-50"
            />
          </div>

          {/* Photo Preview */}
          {photoPreview && (
            <div className="mt-6">
              <p className="text-white/80 font-medium mb-3">Photo Preview</p>
              <div className="relative rounded-lg overflow-hidden border border-white/10">
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="w-full h-64 object-cover"
                />
              </div>
              <p className="text-white/60 text-sm mt-2">
                {photo?.name} ({(photo?.size ? photo.size / 1024 : 0).toFixed(2)} KB)
              </p>
            </div>
          )}

          {/* Location Section */}
          <div className="pt-4 border-t border-white/10">
            <label className="block text-white/80 font-medium mb-3">
              Location
            </label>
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={loading || analyzing}
              className="w-full bg-teal-500 hover:bg-teal-600 disabled:bg-teal-500/50
                text-white font-semibold py-3 px-4 rounded-lg
                transition-colors duration-200 disabled:cursor-not-allowed"
            >
              {loading ? 'Getting Location...' : 'Get My Location'}
            </button>

            {lat && lng && (
              <div className="mt-4 p-4 bg-white/5 border border-teal-500/30 rounded-lg">
                <p className="text-white/80">
                  <span className="font-semibold">Latitude:</span>{' '}
                  <span className="text-teal-400">{lat.toFixed(6)}</span>
                </p>
                <p className="text-white/80">
                  <span className="font-semibold">Longitude:</span>{' '}
                  <span className="text-teal-400">{lng.toFixed(6)}</span>
                </p>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-6 border-t border-white/10">
            <button
              type="submit"
              disabled={analyzing || !photo || !lat || !lng}
              className="w-full bg-teal-500 hover:bg-teal-600 disabled:bg-teal-500/50
                text-white font-semibold py-3 px-4 rounded-lg
                transition-colors duration-200 disabled:cursor-not-allowed"
            >
              {analyzing ? 'Analyzing photo...' : 'Analyze with AI'}
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg">
              <p className="text-red-300 text-sm">{error}</p>
              {analyzing && (
                <button
                  type="button"
                  onClick={() => {
                    setAnalyzing(false);
                    setError(null);
                  }}
                  className="mt-2 text-red-300 underline text-sm hover:text-red-200"
                >
                  Dismiss
                </button>
              )}
            </div>
          )}

          {/* Status Summary */}
          <div className="pt-4 text-white/60 text-sm space-y-1">
            <p>Photo: {photo ? '✓ Selected' : '○ Not selected'}</p>
            <p>Location: {lat && lng ? '✓ Captured' : '○ Not captured'}</p>
            <p>Classification: {classificationResult ? '✓ Completed' : '○ Pending'}</p>
          </div>
        </form>

        {/* Classification Result Card */}
        {classificationResult && (
          <div className="mt-8 pt-8 border-t border-white/10">
            <h2 className="text-2xl font-bold mb-6 text-center">AI Classification</h2>

            <div className="space-y-4">
              {/* Category */}
              <div>
                <p className="text-white/60 text-sm font-medium mb-2">Category</p>
                <div
                  className={`${getCategoryColor(
                    classificationResult.category
                  )} border rounded-lg p-3 text-center font-semibold capitalize`}
                >
                  {classificationResult.category.replace(/_/g, ' ')}
                </div>
              </div>

              {/* Severity */}
              <div>
                <p className="text-white/60 text-sm font-medium mb-2">Severity</p>
                <div
                  className={`${getSeverityColor(
                    classificationResult.severity
                  )} border rounded-lg p-3 text-center font-semibold capitalize`}
                >
                  {classificationResult.severity}
                </div>
              </div>

              {/* Description */}
              <div>
                <p className="text-white/60 text-sm font-medium mb-2">Description</p>
                <div className="bg-white/5 border border-white/10 rounded-lg p-3">
                  <p className="text-white/80">{classificationResult.description}</p>
                </div>
              </div>

              {/* Ward Selection */}
              <div>
                <p className="text-white/60 text-sm font-medium mb-2">Ward</p>
                <select
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  disabled={submitting}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-3
                    text-white/80 focus:border-teal-400 focus:outline-none
                    focus:ring-2 focus:ring-teal-400/20 transition-colors
                    disabled:opacity-50 disabled:cursor-not-allowed"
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
              <div>
                <p className="text-white/60 text-sm font-medium mb-2">Location</p>
                <div className="bg-white/5 border border-white/10 rounded-lg p-3">
                  <p className="text-white/80 text-sm">
                    Lat: <span className="text-teal-400 font-mono">{lat?.toFixed(6)}</span> | Lng:{' '}
                    <span className="text-teal-400 font-mono">{lng?.toFixed(6)}</span>
                  </p>
                </div>
              </div>

              {/* Confirm Button */}
              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleConfirmSubmit}
                  disabled={submitting}
                  className="w-full bg-teal-500 hover:bg-teal-600 disabled:bg-teal-500/50
                    text-white font-semibold py-3 px-4 rounded-lg
                    transition-colors duration-200 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Submitting...' : 'Confirm & Submit Report'}
                </button>
              </div>

              {/* Edit Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setClassificationResult(null);
                  }}
                  disabled={submitting}
                  className="w-full bg-white/5 hover:bg-white/10 border border-white/10
                    text-white/70 font-semibold py-2 px-4 rounded-lg
                    transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Edit & Re-Analyze
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
