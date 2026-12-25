import type { Metadata } from 'next';
import { getPolicies, LIST_FIELDS } from '@/lib/data';
import DepartmentsContent from './DepartmentsContent';

export const metadata: Metadata = {
    title: 'Departments',
    description: 'What each UK government department and regulator has published about AI.',
};

// Rebuild from the database at most hourly. Without this the page is frozen at
// deploy time and weekly ETL rows never appear until the next deploy.
export const revalidate = 3600;

export default async function DepartmentsPage() {
    const policies = await getPolicies({}, LIST_FIELDS);
    return <DepartmentsContent initialPolicies={policies} />;
}
