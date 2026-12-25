'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Policy } from '@/types/policy';
import { ClosingDate, PolicyTypeBadge, NeutralBadge, DocumentTypeBadge } from '@/components/Badges';
import { formatDate } from '@/lib/utils';
import { FILTERS, type Filter } from '@/lib/filters';
import { deptLabel } from '@/lib/departments';
import { Search, ArrowRight, ExternalLink, TrendingUp, FileText, AlertCircle, BookOpen } from 'lucide-react';

// ── Main content ─────────────────────────────────────────────────────────────

interface HomeContentProps {
    feeds: Record<string, Policy[]>;
    milestones: Policy[];
    openConsultations: Policy[];
    regulators: { dept: string; count: number; name: string; role: string }[];
    stats: { total: number; regulatory: number; thisMonth: number; lastQuarter: number };
}

export default function HomeContent({ feeds, milestones, openConsultations, regulators, stats }: HomeContentProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState<Filter>('All');
    const recentPolicies = feeds[activeFilter];

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            window.location.href = `/policy-explorer?q=${encodeURIComponent(searchTerm)}`;
        }
    };

    return (
        <div className="bg-slate-50">

            {/* ── Hero: narrow, left-aligned, institutional ─────────────── */}
            <section className="bg-[#0F172A]">
                {/* Thin UK accent stripe */}
                <div className="h-[3px] bg-gradient-to-r from-[#012169] via-[#C8102E] to-[#012169]" />

                <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-10">
                    <div className="max-w-2xl">
                        <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight leading-snug mb-2">
                            Follow UK AI regulation, consultations, strategy and guidance.
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-6 max-w-lg">
                            Documents from UK government departments and regulators, summarised by AI and linked to the official source. Published since January 2025, updated weekly.
                        </p>

                        {/* Search */}
                        <form onSubmit={handleSearch} className="flex gap-2 mb-5">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    aria-label="Search documents"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                    placeholder="Search regulations, strategies, guidance, departments…"
                                    className="w-full pl-9 pr-4 py-2.5 bg-[#1E293B] border border-[#334155] rounded-md text-sm text-white placeholder-slate-400 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                                />
                            </div>
                            <button
                                type="submit"
                                className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-md transition-colors flex-shrink-0"
                            >
                                Search
                            </button>
                        </form>

                        {/* Navigation tabs — link to main site sections */}
                        <div className="flex flex-wrap gap-2">
                            {[
                                { label: 'Policy Explorer', href: '/policy-explorer' },
                                { label: 'Regulations', href: '/regulations' },
                                { label: 'Departments', href: '/departments' },
                                { label: 'Analytics', href: '/analytics' },
                            ].map(link => (
                                <a
                                    key={link.label}
                                    href={link.href}
                                    className="px-3 py-1 rounded text-xs font-medium border border-[#334155] text-slate-400 hover:border-slate-500 hover:text-slate-300 bg-transparent transition-colors"
                                >
                                    {link.label}
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Stats band ──────────────────────────────────────────────── */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-slate-100">
                        {[
                            { label: 'Documents tracked', value: stats.total, icon: FileText },
                            { label: 'Regulatory documents', value: stats.regulatory, icon: AlertCircle },
                            { label: 'New this month', value: stats.thisMonth, icon: TrendingUp },
                            { label: 'Departments & regulators', value: regulators.length, icon: BookOpen },
                        ].map(({ label, value, icon: Icon }) => (
                            <div key={label} className="py-4 px-6 flex items-center gap-3">
                                <Icon className="w-4 h-4 text-slate-300 flex-shrink-0" strokeWidth={1.5} />
                                <div>
                                    <div className="text-xl font-semibold text-slate-900 nums-tabular leading-none">{value}</div>
                                    <div className="text-xs text-slate-500 mt-0.5">{label}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Body ────────────────────────────────────────────────────── */}
            <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* Departments & regulators — built from real data, linked by code */}
                <div className="mb-8">
                    <div className="flex items-baseline justify-between mb-3">
                        <h2 className="section-label">Departments &amp; regulators</h2>
                        <span className="text-xs text-slate-500">{regulators.length} sources · click to filter</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                        {regulators.map(r => (
                            <Link
                                key={r.dept}
                                href={`/policy-explorer?dept=${encodeURIComponent(r.dept)}`}
                                className="card p-3 hover:border-primary-300 hover:bg-primary-50 transition-colors group"
                            >
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <span className="text-[10px] font-semibold text-primary-700 bg-primary-50 group-hover:bg-primary-100 border border-primary-100 rounded px-1.5 py-0.5 tracking-wide">
                                        {deptLabel(r.dept)}
                                    </span>
                                    <span className="text-xs font-semibold text-slate-500 nums-tabular">{r.count}</span>
                                </div>
                                <div className="text-[11px] font-medium text-slate-800 leading-tight mb-1">{r.name}</div>
                                <div className="text-[10px] text-slate-500 leading-tight">{r.role}</div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Two column: Feed + Sidebar */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Latest updates feed — 2/3 width */}
                    <div className="lg:col-span-2">
                        {/* Type filters — filter the feed below */}
                        <div className="flex flex-wrap gap-2 mb-4">
                            {FILTERS.map(f => (
                                <span key={f} className="flex items-center gap-2">
                                    {f === 'Consultation' && <span className="h-4 w-px bg-slate-200" aria-hidden="true" />}
                                    <button
                                        onClick={() => setActiveFilter(f)}
                                        aria-pressed={activeFilter === f}
                                        className={`px-3 py-1 rounded text-xs font-medium border transition-colors ${
                                            activeFilter === f
                                                ? 'bg-primary-600 border-primary-600 text-white'
                                                : 'border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700 bg-white'
                                        }`}
                                    >
                                        {f}
                                    </button>
                                </span>
                            ))}
                        </div>

                        <div className="flex items-baseline justify-between mb-3">
                            <h2 className="section-label">
                                Latest updates{activeFilter !== 'All' ? ` · ${activeFilter}` : ''}
                            </h2>
                            <Link href="/policy-explorer" className="text-xs text-primary-600 hover:text-primary-800 flex items-center gap-1">
                                View all <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>

                        {recentPolicies.length === 0 ? (
                            <div className="card p-8 text-center text-sm text-slate-500">
                                No {activeFilter.toLowerCase()} entries found in the current feed.
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {recentPolicies.map((policy) => (
                                    <article
                                        key={policy.url}
                                        className="relative rounded-md border border-slate-300 bg-white p-4 transition-colors hover:border-slate-400"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <h3 className="text-sm font-semibold leading-snug text-slate-900">
                                                <Link href={`/policy/${policy.id}`} prefetch={false} className="after:absolute after:inset-0">{policy.title}</Link>
                                            </h3>
                                            <span className="whitespace-nowrap text-xs text-slate-500 nums-tabular">{formatDate(policy.published_date)}</span>
                                        </div>
                                        <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{deptLabel(policy.dept)}</p>
                                        {policy.ai_summary && (
                                            <p className="mt-2 text-xs leading-relaxed text-slate-700 line-clamp-2">{policy.ai_summary}</p>
                                        )}
                                        <div className="mt-3 flex flex-wrap gap-1.5">
                                            <PolicyTypeBadge type={policy.policy_type} />
                                            <DocumentTypeBadge format={policy.format} />
                                            <ClosingDate policy={policy} />
                                            {policy.sector_focus && <NeutralBadge>{policy.sector_focus}</NeutralBadge>}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Sidebar — 1/3 width */}
                    <div className="space-y-4">

                        {openConsultations.length > 0 && (
                            <div className="card p-4">
                                <h2 className="section-label mb-3">Open consultations</h2>
                                <ul className="space-y-3">
                                    {openConsultations.map(c => (
                                        <li key={c.id}>
                                            <Link href={`/policy/${c.id}`} prefetch={false} className="block text-xs font-medium leading-snug text-slate-800 hover:text-primary-700">
                                                {c.title}
                                            </Link>
                                            <span className="text-xs text-slate-500">{deptLabel(c.dept)} · </span>
                                            <ClosingDate policy={c} />
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* The latest regulatory documents (lib/regulatory.ts) */}
                        <div>
                            <div className="flex items-baseline justify-between mb-3">
                                <h2 className="section-label">Latest regulatory documents</h2>
                            </div>
                            <div className="card p-4">
                                <div className="relative">
                                    <div className="absolute left-[5px] top-2 bottom-2 w-px bg-slate-200" />
                                    <div className="space-y-5">
                                        {milestones.map((m, i) => (
                                            <div key={m.url} className="flex gap-3 relative">
                                                <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1 relative z-10 ${
                                                    i === 0 ? 'bg-primary-500' :
                                                    i === 1 ? 'bg-slate-400' : 'bg-slate-200 border border-slate-300'
                                                }`} />
                                                <div>
                                                    <div className={`text-[10px] font-semibold tracking-wider uppercase mb-0.5 ${
                                                        i === 0 ? 'text-primary-600' : 'text-slate-500'
                                                    }`}>
                                                        {formatDate(m.published_date)} · {deptLabel(m.dept)}
                                                    </div>
                                                    <a
                                                        href={m.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-xs font-medium text-slate-800 mb-0.5 leading-snug hover:text-primary-700 block"
                                                    >
                                                        {m.title}
                                                    </a>
                                                    {m.ai_summary && (
                                                        <div className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                                                            {m.ai_summary}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="mt-4 pt-3 border-t border-slate-100">
                                    <Link href="/regulations" className="text-xs text-primary-600 hover:text-primary-800 font-medium">
                                        View all regulatory documents →
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* Recently active count */}
                        <div className="card p-4">
                            <h2 className="section-label mb-3">Recently active</h2>
                            <Link href="/policy-explorer" className="flex items-center justify-between group">
                                <div>
                                    <div className="text-2xl font-semibold text-slate-900 nums-tabular leading-none mb-1">
                                        {stats.lastQuarter}
                                    </div>
                                    <div className="text-xs text-slate-500">Published in the last 3 months</div>
                                </div>
                                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-primary-600 transition-colors" />
                            </Link>
                        </div>

                        {/* Source authorities */}
                        <div className="card p-4">
                            <h2 className="section-label mb-3">Source authorities</h2>
                            <div className="space-y-2">
                                {[
                                    { label: 'GOV.UK policy papers', href: 'https://www.gov.uk/search/policy-papers-and-consultations' },
                                    { label: 'ICO AI guidance hub', href: 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/artificial-intelligence/' },
                                    { label: 'CMA AI updates', href: 'https://www.gov.uk/cma-cases/ai-foundation-models-review' },
                                    { label: 'AI Security Institute', href: 'https://www.aisi.gov.uk' },
                                ].map(link => (
                                    <a
                                        key={link.label}
                                        href={link.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-between text-xs text-slate-600 hover:text-primary-700 py-1 border-b border-slate-50 last:border-0 group"
                                    >
                                        {link.label}
                                        <ExternalLink className="w-3 h-3 text-slate-300 group-hover:text-primary-500 flex-shrink-0" />
                                    </a>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
