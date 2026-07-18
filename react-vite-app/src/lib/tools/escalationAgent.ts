import supabase from '../supabase';

export interface EscalationResult {
  escalatedCount: number;
  complaints: Array<{
    id: string;
    category: string;
    severity: string;
    ward: string;
    description: string;
  }>;
  error?: string;
}

export async function runEscalationCheck(): Promise<EscalationResult> {
  try {
    // Calculate timestamp for 1 hour ago
    const oneHourAgo = new Date();
    oneHourAgo.setHours(oneHourAgo.getHours() - 1);
    const oneHourAgoIso = oneHourAgo.toISOString();

    console.log(`Fetching complaints older than 1 hour (${oneHourAgoIso})...`);

    // Fetch all open complaints created more than 1 hour ago
    const { data: complaintsToEscalate, error: fetchError } = await supabase
      .from('complaints')
      .select('id, category, severity, ward, description, created_at, status')
      .eq('status', 'open')
      .lt('created_at', oneHourAgoIso)
      .order('created_at', { ascending: true });

    if (fetchError) {
      throw new Error(`Failed to fetch complaints: ${fetchError.message}`);
    }

    if (!complaintsToEscalate || complaintsToEscalate.length === 0) {
      console.log('No complaints older than 1 hour found. Escalation check complete.');
      return {
        escalatedCount: 0,
        complaints: [],
      };
    }

    console.log(`Found ${complaintsToEscalate.length} complaints to escalate`);

    // Get all IDs to update
    const complaintIds = complaintsToEscalate.map((c) => c.id);

    // Update all complaints to 'escalated' status
    const { error: updateError, data: updatedData } = await supabase
      .from('complaints')
      .update({
        status: 'escalated',
      })
      .in('id', complaintIds)
      .select();

    if (updateError) {
      throw new Error(`Failed to update complaints: ${updateError.message}`);
    }

    console.log(`Successfully escalated ${updatedData?.length || complaintIds.length} complaints`);

    // Log escalation details for audit trail
    console.log('Escalated Complaints:', {
      count: complaintsToEscalate.length,
      complaints: complaintsToEscalate.map((c) => ({
        id: c.id,
        category: c.category,
        severity: c.severity,
        ward: c.ward,
        createdAt: c.created_at,
        description: c.description,
      })),
    });

    return {
      escalatedCount: complaintsToEscalate.length,
      complaints: complaintsToEscalate.map((c) => ({
        id: c.id,
        category: c.category,
        severity: c.severity,
        ward: c.ward,
        description: c.description,
      })),
    };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
    console.error('Escalation check failed:', errorMessage);
    throw new Error(`Escalation check failed: ${errorMessage}`);
  }
}
