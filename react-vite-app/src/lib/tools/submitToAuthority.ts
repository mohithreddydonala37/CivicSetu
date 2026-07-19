import emailjs from '@emailjs/browser';

interface ComplaintForEmail {
  id?: string;
  category: string;
  severity: string;
  description: string;
  photo_url: string;
  lat: number;
  lng: number;
  ward: string;
  department: string;
  department_email: string;
  created_at?: string;
}

interface EmailSubmissionResult {
  success: boolean;
  message: string;
  emailResponse?: any;
  error?: string;
}

export async function submitToAuthority(
  complaint: ComplaintForEmail
): Promise<EmailSubmissionResult> {
  try {
    // Verify EmailJS configuration
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      throw new Error(
        'EmailJS configuration missing. Please set VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY environment variables.'
      );
    }

    // Initialize EmailJS once (safe to call multiple times)
    emailjs.init(publicKey);

    // Format category and location for email
    const categoryLabel = String(complaint.category)
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());

    const severityLabel = String(complaint.severity).charAt(0).toUpperCase() + String(complaint.severity).slice(1);

    const locationCoords = `Latitude: ${complaint.lat.toFixed(6)}, Longitude: ${complaint.lng.toFixed(6)}`;

    // Prepare email template variables
    const templateParams = {
      to_email: complaint.department_email,
      department_name: complaint.department,
      category: categoryLabel,
      severity: severityLabel,
      description: complaint.description,
      ward: complaint.ward,
      location: locationCoords,
      photo_url: complaint.photo_url,
      complaint_id: complaint.id || 'N/A',
      timestamp: complaint.created_at ? new Date(complaint.created_at).toLocaleString() : new Date().toLocaleString(),
    };

    console.log('Sending complaint email to:', complaint.department_email);
    console.log('Template variables:', templateParams);

    // Send email via EmailJS
    const response = await emailjs.send(serviceId, templateId, templateParams);

    if (response.status !== 200) {
      throw new Error(`EmailJS returned status ${response.status}`);
    }

    console.log('Email sent successfully:', response);

    return {
      success: true,
      message: `✓ Complaint forwarded to ${complaint.department}`,
      emailResponse: response,
    };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
    console.error('Email submission failed:', errorMessage);

    // Don't fail the entire complaint submission if email fails
    // Return a soft error that can be shown to user
    return {
      success: false,
      message: `⚠ Complaint submitted but email notification failed: ${errorMessage}`,
      error: errorMessage,
    };
  }
}
