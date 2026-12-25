import { documentTypeCategory } from '@/components/Badges';
import type { Policy } from '@/types/policy';

// The one definition of "regulatory document". Every count or list labelled
// that way (Regulations page, homepage, Departments, Analytics) uses this, so
// the figures always agree.

// Announcements about rules aren't the rules: news and speeches stay in the
// Explorer, and the Regulations page lists only the documents regulators issue.
// Transparency records describe how one body uses one tool; they impose nothing.
const EXCLUDED_CATEGORIES = new Set(['News & press releases', 'Speeches & statements', 'Transparency']);

// The model's policy_type label misses real regulatory documents, so these are
// also included whatever their label.
const CONSULTATION_CATEGORIES = new Set(['Open consultation', 'Closed consultation']);
const REGULATORS = new Set(['ICO', 'CMA', 'FCA', 'Ofcom', 'MHRA', 'IPO', 'Ofqual']);
// Same strong-AI terms as ingestion/extract.py _STRONG_AI_RE. Keeps out
// consultations that only touch AI in passing (e.g. T Level content).
const AI_TITLE = /\b(artificial intelligence|ai|machine learning|large language models?|llms?|generative ai|foundation models?|algorithmic|computer vision|natural language processing|deepfakes?)\b/i;
// Regulatory documents no rule above catches. Add a URL here to pin one.
const PINNED_URLS = new Set([
    'https://www.gov.uk/government/publications/ai-cyber-security-code-of-practice',
    'https://www.gov.uk/government/publications/generative-ai-product-safety-standards',
    'https://www.gov.uk/government/publications/the-regulation-of-artificial-intelligence-as-a-medical-device-government-response-to-the-rhc',
    'https://www.gov.uk/government/publications/ofquals-approach-to-regulating-the-use-of-artificial-intelligence-in-the-qualifications-sector',
    'https://www.gov.uk/government/publications/government-response-to-the-national-commissions-recommendations-on-the-regulation-of-ai-in-healthcare',
]);

export function isRegulatoryDocument(p: Pick<Policy, 'format' | 'policy_type' | 'title' | 'dept' | 'url'>): boolean {
    const category = documentTypeCategory(p.format);
    if (EXCLUDED_CATEGORIES.has(category)) return false;
    return (
        p.policy_type === 'Regulation & Compliance' ||
        (CONSULTATION_CATEGORIES.has(category) && AI_TITLE.test(p.title)) ||
        // Only guidance on how to comply: regulators also file application
        // forms and programme reports as "guidance".
        (REGULATORS.has(p.dept) && category === 'Guidance' && p.policy_type === 'Implementation Guidance') ||
        PINNED_URLS.has(p.url)
    );
}
