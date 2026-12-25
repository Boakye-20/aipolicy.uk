import { documentTypeCategory } from '@/components/Badges';
import { isRegulatoryDocument } from '@/lib/regulatory';
import type { Policy } from '@/types/policy';

// The type filters above the homepage feed.
export const FILTERS = ['All', 'Regulatory', 'Guidance', 'Strategy', 'Consultation', 'Research', 'Funding', 'International'] as const;
export type Filter = (typeof FILTERS)[number];

const FILTER_TO_TYPE: Partial<Record<Filter, string>> = {
    Guidance:      'Implementation Guidance',
    Strategy:      'Strategy & Frameworks',
    Research:      'Research & Analysis',
    Funding:       'Funding & Investment',
    International:  'International Cooperation',
};

export function matchesFilter(p: Policy, filter: Filter): boolean {
    if (filter === 'All') return true;
    if (filter === 'Regulatory') return isRegulatoryDocument(p);
    if (filter === 'Consultation') {
        // Consultation is a document type, not a policy_type. Match on the
        // same grouped categories the Explorer/Regulations filters use (open
        // and closed consultations + calls for evidence) — no title sniffing,
        // so consultation *responses* and outcomes don't false-match.
        const cat = documentTypeCategory(p.format);
        return cat === 'Open consultation' || cat === 'Closed consultation';
    }
    return p.policy_type === FILTER_TO_TYPE[filter];
}
