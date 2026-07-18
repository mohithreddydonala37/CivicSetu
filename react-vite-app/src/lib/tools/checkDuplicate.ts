import supabase from '../supabase';

export interface ComplaintRecord {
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

/**
 * Calculate distance between two points using the haversine formula
 * @param lat1 Latitude of point 1
 * @param lng1 Longitude of point 1
 * @param lat2 Latitude of point 2
 * @param lng2 Longitude of point 2
 * @returns Distance in meters
 */
function calculateHaversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance;
}

/**
 * Check for duplicate complaints within 150 meters with the same category
 * @param lat Latitude of the new complaint
 * @param lng Longitude of the new complaint
 * @param category Category of the issue
 * @returns Matching complaint if found within 150m, otherwise null
 */
export async function checkDuplicate(
  lat: number,
  lng: number,
  category: string
): Promise<ComplaintRecord | null> {
  try {
    if (!lat || !lng || !category) {
      throw new Error('Missing required parameters: lat, lng, category');
    }

    // Query Supabase for complaints with the same category
    const { data: complaints, error } = await supabase
      .from('complaints')
      .select('*')
      .eq('category', category);

    if (error) {
      throw new Error(`Failed to query complaints: ${error.message}`);
    }

    if (!complaints || complaints.length === 0) {
      // No complaints with this category found
      console.log(`No existing complaints found for category: ${category}`);
      return null;
    }

    // Check each complaint for proximity (within 150 meters)
    const THRESHOLD_METERS = 150;

    for (const complaint of complaints) {
      const distance = calculateHaversineDistance(
        lat,
        lng,
        complaint.lat,
        complaint.lng
      );

      console.log(
        `Distance to complaint ${complaint.id}: ${distance.toFixed(2)}m`
      );

      if (distance <= THRESHOLD_METERS) {
        console.log(
          `Found duplicate complaint ${complaint.id} within ${distance.toFixed(2)}m`
        );
        return complaint as ComplaintRecord;
      }
    }

    // No complaints found within threshold
    console.log(
      `No complaints found within ${THRESHOLD_METERS}m for category: ${category}`
    );
    return null;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    console.error('Duplicate check failed:', errorMessage);
    throw error;
  }
}
