import supabase from '../supabase';

interface SafeRouteResult {
  suggestion: string;
  unsafeWards: Array<{
    ward: string;
    unsafeCount: number;
  }>;
  safeAlternative?: string;
}

export async function suggestSafeRoute(
  startWard: string,
  endWard: string
): Promise<SafeRouteResult> {
  try {
    if (!startWard || !endWard) {
      throw new Error('Both start and end wards must be selected');
    }

    if (startWard === endWard) {
      return {
        suggestion: `You're staying within ${startWard}. Check local conditions below.`,
        unsafeWards: [],
      };
    }

    console.log(`Checking route safety from ${startWard} to ${endWard}...`);

    // Fetch unsafe_area complaints from both start and end wards
    const { data: unsafeComplaints, error: fetchError } = await supabase
      .from('complaints')
      .select('id, ward, category, severity, created_at')
      .eq('category', 'unsafe_area')
      .in('ward', [startWard, endWard])
      .order('created_at', { ascending: false });

    if (fetchError) {
      throw new Error(`Failed to fetch safety data: ${fetchError.message}`);
    }

    // Group unsafe complaints by ward
    const wardSafetyMap = new Map<string, number>();
    wardSafetyMap.set(startWard, 0);
    wardSafetyMap.set(endWard, 0);

    if (unsafeComplaints && unsafeComplaints.length > 0) {
      unsafeComplaints.forEach((complaint) => {
        const ward = complaint.ward;
        const current = wardSafetyMap.get(ward) || 0;
        wardSafetyMap.set(ward, current + 1);
      });
    }

    // Build unsafe wards list
    const unsafeWards = Array.from(wardSafetyMap.entries())
      .map(([ward, count]) => ({
        ward,
        unsafeCount: count,
      }))
      .filter((w) => w.unsafeCount > 0)
      .sort((a, b) => b.unsafeCount - a.unsafeCount);

    // Generate suggestion
    let suggestion = '';

    if (unsafeWards.length === 0) {
      suggestion = `✓ Route from ${startWard} to ${endWard} appears safe. No unsafe area reports found.`;
    } else if (unsafeWards.length === 1) {
      const unsafe = unsafeWards[0];
      const safeWard = unsafe.ward === startWard ? endWard : startWard;
      suggestion = `⚠ Avoid ${unsafe.ward} after dark — ${unsafe.unsafeCount} unsafe report${
        unsafe.unsafeCount !== 1 ? 's' : ''
      } logged. Consider alternate route via ${safeWard}.`;
    } else {
      // Both wards have unsafe reports
      const startUnsafe = unsafeWards.find((w) => w.ward === startWard)?.unsafeCount || 0;
      const endUnsafe = unsafeWards.find((w) => w.ward === endWard)?.unsafeCount || 0;
      const worstWard = startUnsafe > endUnsafe ? startWard : endWard;
      const worstCount = Math.max(startUnsafe, endUnsafe);

      suggestion = `⚠ Both wards have unsafe reports. ${worstWard} is worse with ${worstCount} report${
        worstCount !== 1 ? 's' : ''
      }. Avoid traveling alone and stay alert throughout the route.`;
    }

    // Find a nearby "safe" ward suggestion
    const { data: allWards, error: wardsError } = await supabase
      .from('complaints')
      .select('ward')
      .neq('ward', startWard)
      .neq('ward', endWard);

    let safeAlternative = '';

    if (!wardsError && allWards && allWards.length > 0) {
      // Get unique wards
      const uniqueWards = Array.from(new Set(allWards.map((c) => c.ward)));

      // Check safety of each ward
      const { data: alternativeUnsafe, error: altError } = await supabase
        .from('complaints')
        .select('id, ward')
        .eq('category', 'unsafe_area')
        .in('ward', uniqueWards.slice(0, 5)); // Check first 5 alternatives

      if (!altError && alternativeUnsafe) {
        const alternativeWardCounts = new Map<string, number>();
        alternativeUnsafe.forEach((c) => {
          const current = alternativeWardCounts.get(c.ward) || 0;
          alternativeWardCounts.set(c.ward, current + 1);
        });

        // Find safest ward
        const safestWard = uniqueWards
          .slice(0, 5)
          .sort((a, b) => (alternativeWardCounts.get(a) || 0) - (alternativeWardCounts.get(b) || 0))[0];

        if (safestWard) {
          safeAlternative = safestWard;
        }
      }
    }

    console.log('Route safety analysis:', {
      startWard,
      endWard,
      unsafeWards,
      suggestion,
      safeAlternative,
    });

    return {
      suggestion,
      unsafeWards,
      safeAlternative,
    };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
    console.error('Route safety check failed:', errorMessage);
    throw new Error(`Route safety check failed: ${errorMessage}`);
  }
}
