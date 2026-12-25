import type { Metadata } from 'next';
import HomeContent from './HomeContent';
import { FILTERS, matchesFilter } from '@/lib/filters';
import { documentTypeCategory } from '@/components/Badges';
import { getPolicies, LIST_FIELDS } from '@/lib/data';
import { DEPT_META, deptLabel } from '@/lib/departments';
import { isRegulatoryDocument } from '@/lib/regulatory';
import { withinDays } from '@/lib/utils';

export const metadata: Metadata = { alternates: { canonical: '/' } };

// Rebuild from the database at most hourly. Without this the page is frozen at
// deploy time and weekly ETL rows never appear until the next deploy.
export const revalidate = 3600;

export default async function Home() {
  // Newest first. Only what the page shows is sent to the browser.
  const policies = await getPolicies({}, { ...LIST_FIELDS, ai_summary: true });
  const regulatory = policies.filter(isRegulatoryDocument);

  const counts: Record<string, number> = {};
  for (const p of policies) if (p.dept) counts[p.dept] = (counts[p.dept] || 0) + 1;

  return (
    <HomeContent
      feeds={Object.fromEntries(FILTERS.map(f => [f, policies.filter(p => matchesFilter(p, f)).slice(0, 5)]))}
      milestones={regulatory.slice(0, 4)}
      openConsultations={policies
        .filter(p => documentTypeCategory(p.format) === 'Open consultation' && p.closing_date)
        .sort((a, b) => new Date(a.closing_date!).getTime() - new Date(b.closing_date!).getTime())}
      regulators={Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .map(([dept, count]) => ({
          dept,
          count,
          name: DEPT_META[dept]?.name ?? deptLabel(dept),
          role: DEPT_META[dept]?.role ?? 'Government department',
        }))}
      stats={{
        total: policies.length,
        regulatory: regulatory.length,
        thisMonth: policies.filter(p => withinDays(p.published_date, 31)).length,
        lastQuarter: policies.filter(p => withinDays(p.published_date, 92)).length,
      }}
    />
  );
}
