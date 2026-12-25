import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { ClosingDate, DocumentTypeBadge, NeutralBadge, PolicyTypeBadge } from '@/components/Badges';
import { getPolicy } from '@/lib/data';
import { DEPT_META, deptLabel } from '@/lib/departments';
import { parseTopics } from '@/lib/topics';
import { formatDate } from '@/lib/utils';

// Built on first visit, then refreshed at most hourly.
export const revalidate = 3600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const policy = await getPolicy((await params).id);
    if (!policy) return {};
    return {
        title: policy.title,
        description: policy.ai_summary?.slice(0, 200),
        alternates: { canonical: `/policy/${policy.id}` },
    };
}

export default async function PolicyPage({ params }: Props) {
    const policy = await getPolicy((await params).id);
    if (!policy) notFound();
    const topics = parseTopics(policy.key_topics);

    return (
        <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
            <Link href="/policy-explorer" className="text-sm text-primary-600 hover:text-primary-700">← All documents</Link>
            <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {DEPT_META[policy.dept]?.name ?? deptLabel(policy.dept)} · {formatDate(policy.published_date)}
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{policy.title}</h1>
            <div className="mt-4 flex flex-wrap gap-1.5">
                <PolicyTypeBadge type={policy.policy_type} />
                <DocumentTypeBadge format={policy.format} />
                <ClosingDate policy={policy} />
                {policy.sector_focus && <NeutralBadge>{policy.sector_focus}</NeutralBadge>}
            </div>

            <div className="mt-6 rounded-md border border-slate-200 bg-white p-6">
                <h2 className="text-sm font-semibold text-slate-900">Summary</h2>
                <p className="mt-2 leading-relaxed text-slate-700">{policy.ai_summary}</p>
                {policy.source_quote && (
                    <figure className="mt-5 border-l-2 border-slate-300 pl-4">
                        <figcaption className="text-xs font-semibold text-slate-500">From the document</figcaption>
                        <blockquote className="mt-1.5 text-sm italic leading-relaxed text-slate-600">
                            &ldquo;{policy.source_quote}&rdquo;
                        </blockquote>
                    </figure>
                )}
                <p className="mt-5 text-xs text-slate-500">
                    The summary and labels are written by AI and can be wrong. Check the official document before relying on them.
                </p>
            </div>

            <a
                href={policy.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-1.5 rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
            >
                Read the official document <ExternalLink className="h-4 w-4" />
            </a>

            {topics.length > 0 && (
                <p className="mt-6 text-sm text-slate-600">
                    Topics:{' '}
                    {topics.join(', ')}
                </p>
            )}
        </article>
    );
}
