import supabase from '../supabase';

export interface ComplaintData {
  photo: File;
  category: string;
  severity: string;
  description: string;
  lat: number;
  lng: number;
  ward: string;
  department: string;
  department_email: string;
}

export interface ComplaintResponse {
  id: string;
  photo_url: string;
  status: string;
  created_at: string;
}

export async function createComplaint(
  data: ComplaintData
): Promise<ComplaintResponse> {
  try {
    // Step 1: Upload photo to Supabase Storage
    const fileName = `${Date.now()}-${data.photo.name}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('photos')
      .upload(fileName, data.photo, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Photo upload failed: ${uploadError.message}`);
    }

    if (!uploadData) {
      throw new Error('Photo upload returned no data');
    }

    // Step 2: Get public URL for the uploaded photo
    const { data: publicUrlData } = supabase.storage
      .from('photos')
      .getPublicUrl(uploadData.path);

    const photoUrl = publicUrlData?.publicUrl;

    if (!photoUrl) {
      throw new Error('Failed to generate public URL for photo');
    }

    // Step 3: Insert complaint record into database
    const { data: complaintData, error: insertError } = await supabase
      .from('complaints')
      .insert([
        {
          category: data.category,
          severity: data.severity,
          description: data.description,
          photo_url: photoUrl,
          lat: data.lat,
          lng: data.lng,
          ward: data.ward,
          status: 'open',
          department: data.department,
          department_email: data.department_email,
        },
      ])
      .select();

    if (insertError) {
      throw new Error(`Failed to create complaint: ${insertError.message}`);
    }

    if (!complaintData || complaintData.length === 0) {
      throw new Error('Complaint creation returned no data');
    }

    const complaint = complaintData[0];

    return {
      id: complaint.id,
      photo_url: photoUrl,
      status: complaint.status,
      created_at: complaint.created_at,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    console.error('Complaint creation failed:', errorMessage);
    throw error;
  }
}
