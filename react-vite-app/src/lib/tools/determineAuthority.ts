import type { AuthorityInfo, IssueCategory } from '../wardAuthorityMap';
import { wardAuthorityMap, defaultAuthority } from '../wardAuthorityMap';

export function determineAuthority(
  ward: string,
  category: IssueCategory
): AuthorityInfo {
  // Normalize ward input (e.g., "Ward 1", "ward 1", "1" -> "Ward 1")
  let normalizedWard = ward.trim();
  
  if (!normalizedWard.toLowerCase().startsWith('ward')) {
    normalizedWard = `Ward ${normalizedWard}`;
  } else {
    // Ensure proper casing
    normalizedWard = normalizedWard.replace(/^ward\s*/i, 'Ward ');
  }

  // Create lookup key
  const key = `${normalizedWard}|${category}` as const;

  // Look up in map and return authority or default
  return wardAuthorityMap[key as keyof typeof wardAuthorityMap] || defaultAuthority;
}
