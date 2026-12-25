import type { Metadata } from 'next';
import { getPolicies, LIST_FIELDS } from '@/lib/data';
import AnalyticsContent from './AnalyticsContent';

export const metadata: Metadata = {
    title: 'Analytics',
    description: 'Trends in UK AI policy publishing by month, department, sector and document type.',
};

// Rebuild from the database at most hourly. Without this the page is frozen at
// deploy time and weekly ETL rows never appear until the next deploy.
export const revalidate = 3600;

export default async function AnalyticsPage() {
    const policies = await getPolicies({}, LIST_FIELDS);
    return <AnalyticsContent initialPolicies={policies} />;
}
