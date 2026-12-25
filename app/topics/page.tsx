import type { Metadata } from 'next';
import { getPolicies, LIST_FIELDS } from '@/lib/data';
import TopicsContent from './TopicsContent';

export const metadata: Metadata = {
    title: 'Topics',
    description: 'Themes across UK AI policy documents, and which departments publish on them.',
};

// Rebuild from the database at most hourly. Without this the page is frozen at
// deploy time and weekly ETL rows never appear until the next deploy.
export const revalidate = 3600;

export default async function TopicsPage() {
    const policies = await getPolicies({}, { ...LIST_FIELDS, key_topics: true });
    return <TopicsContent initialPolicies={policies} />;
}
