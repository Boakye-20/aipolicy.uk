import type { Metadata } from 'next';
import { getPolicies, LIST_FIELDS } from '@/lib/data';
import { isRegulatoryDocument } from '@/lib/regulatory';
import RegulationsContent from './RegulationsContent';

export const metadata: Metadata = {
    title: 'Regulations',
    description: 'Key UK laws with AI provisions and their status, plus AI consultations, guidance and decisions from UK regulators.',
};

// Rebuild from the database at most hourly. Without this the page is frozen at
// deploy time and weekly ETL rows never appear until the next deploy.
export const revalidate = 3600;

export default async function RegulationsPage() {
    const policies = await getPolicies({}, { ...LIST_FIELDS, ai_summary: true, source_quote: true });
    return <RegulationsContent initialPolicies={policies.filter(isRegulatoryDocument)} />;
}
