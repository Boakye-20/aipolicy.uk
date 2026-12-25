import type { Metadata } from 'next';
import { getPolicies, LIST_FIELDS } from '@/lib/data';
import PolicyExplorerContent from './PolicyExplorerContent';

export const metadata: Metadata = {
    title: 'Policy explorer',
    description: 'Search and filter UK AI policy, regulation, consultations and guidance documents.',
};

// Rebuild from the database at most hourly. Filters are read from the URL in
// the browser, so this page can be cached like the others.
export const revalidate = 3600;

export default async function PolicyExplorerPage() {
    const policies = await getPolicies({}, { ...LIST_FIELDS, ai_summary: true, key_topics: true });
    return <PolicyExplorerContent initialPolicies={policies} />;
}
