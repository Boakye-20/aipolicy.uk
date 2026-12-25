'use client';

import { useState, useEffect } from 'react';
import { Policy } from '@/types/policy';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { deptLabel } from '@/lib/departments';
import { Search, Download, ExternalLink } from 'lucide-react';
import { ClosingDate, PolicyTypeBadge, NeutralBadge, DocumentTypeBadge, documentTypeCategory, DOCUMENT_TYPE_CATEGORIES } from '@/components/Badges';

interface PolicyExplorerContentProps {
    initialPolicies: Policy[];
}

export default function PolicyExplorerContent({ initialPolicies }: PolicyExplorerContentProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        dept: '',
        policyType: '',
        sector: '',
        documentType: '',
        dateFrom: '',
        dateTo: '',
    });
    const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;

    // Keep the search and filters in the URL so a view can be shared or
    // bookmarked. Read once on load, then written on every change.
    const [urlRead, setUrlRead] = useState(false);
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        setSearchTerm(params.get('q') || '');
        setFilters(f => Object.fromEntries(Object.keys(f).map(k => [k, params.get(k) || ''])) as typeof f);
        setUrlRead(true);
    }, []);
    useEffect(() => {
        if (!urlRead) return;
        const params = new URLSearchParams();
        for (const [k, v] of Object.entries({ q: searchTerm, ...filters })) if (v) params.set(k, v);
        const query = params.toString();
        window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
    }, [urlRead, searchTerm, filters]);

    const applyFilters = () => {
        let filtered = [...initialPolicies];

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(p =>
                p.title?.toLowerCase().includes(term) ||
                p.ai_summary?.toLowerCase().includes(term) ||
                p.key_topics?.toLowerCase().includes(term)
            );
        }

        if (filters.dept) filtered = filtered.filter(p => p.dept === filters.dept);
        if (filters.policyType) filtered = filtered.filter(p => p.policy_type === filters.policyType);
        if (filters.sector) filtered = filtered.filter(p => p.sector_focus === filters.sector);
        if (filters.documentType) filtered = filtered.filter(p => documentTypeCategory(p.format) === filters.documentType);
        if (filters.dateFrom) filtered = filtered.filter(p => new Date(p.published_date) >= new Date(filters.dateFrom));
        if (filters.dateTo) filtered = filtered.filter(p => new Date(p.published_date) <= new Date(filters.dateTo));

        filtered.sort((a, b) => {
            const aTime = new Date(a.published_date).getTime();
            const bTime = new Date(b.published_date).getTime();
            return sortOrder === 'newest' ? bTime - aTime : aTime - bTime;
        });

        return filtered;
    };

    const clearFilters = () => {
        setSearchTerm('');
        setFilters({ dept: '', policyType: '', sector: '', documentType: '', dateFrom: '', dateTo: '' });
    };

    const filteredPolicies = applyFilters();

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filters, sortOrder]);

    const exportResults = () => {
        if (filteredPolicies.length === 0) return;
        const csv = [
            Object.keys(filteredPolicies[0]).join(','),
            ...filteredPolicies.map(p => Object.values(p).map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-policy-export-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    const departments = [...new Set(initialPolicies.map(p => p.dept))].sort();
    const policyTypes = [...new Set(initialPolicies.map(p => p.policy_type))].sort();
    const sectors = [...new Set(initialPolicies.map(p => p.sector_focus))].sort();
    const documentCategories = DOCUMENT_TYPE_CATEGORIES.filter(c => initialPolicies.some(p => documentTypeCategory(p.format) === c));

    const lastUpdated = (() => {
        const times = initialPolicies.map(p => new Date(p.published_date).getTime()).filter(t => !isNaN(t));
        return times.length ? formatDate(new Date(Math.max(...times)).toISOString()) : '';
    })();

    const totalPages = Math.ceil(filteredPolicies.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentPolicies = filteredPolicies.slice(startIndex, startIndex + itemsPerPage);

    return (
        <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Policy explorer</h1>
                <p className="mt-1 text-sm text-slate-600">
                    Search and filter every AI document tracked. The address bar keeps your filters, so you can bookmark or share a view.
                </p>
            </div>

            <div className="rounded-md border border-slate-200 bg-white p-4 mb-4">
                <div className="flex items-center gap-3">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
                        <input
                            type="text"
                            aria-label="Search documents"
                            placeholder="Search by title, summary or topic…"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-md text-sm focus:ring-1 focus:ring-primary-500 focus:border-primary-500 focus:outline-none"
                        />
                    </div>
                    <button
                        onClick={exportResults}
                        disabled={filteredPolicies.length === 0}
                        className="flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Download className="w-4 h-4" />
                        Export
                    </button>
                </div>
            </div>

            <div className="mb-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 items-end gap-2">
                    <select aria-label="Department" value={filters.dept} onChange={(e) => setFilters({ ...filters, dept: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500">
                        <option value="">All departments</option>
                        {departments.map(dept => <option key={dept} value={dept}>{deptLabel(dept)}</option>)}
                    </select>
                    <select aria-label="Policy type" value={filters.policyType} onChange={(e) => setFilters({ ...filters, policyType: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500">
                        <option value="">All types</option>
                        {policyTypes.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                    <select aria-label="Sector" value={filters.sector} onChange={(e) => setFilters({ ...filters, sector: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500">
                        <option value="">All sectors</option>
                        {sectors.map(sector => <option key={sector} value={sector}>{sector}</option>)}
                    </select>
                    <select aria-label="Document type" value={filters.documentType} onChange={(e) => setFilters({ ...filters, documentType: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500">
                        <option value="">All document types</option>
                        {documentCategories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <label className="flex flex-col">
                        <span className="mb-1 px-0.5 text-[11px] font-medium text-slate-500">Published from</span>
                        <input type="date" value={filters.dateFrom} onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
                    </label>
                    <label className="flex flex-col">
                        <span className="mb-1 px-0.5 text-[11px] font-medium text-slate-500">Published to</span>
                        <input type="date" value={filters.dateTo} onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })} className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
                    </label>
                    <select aria-label="Sort order" value={sortOrder} onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')} className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500">
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                    </select>
                </div>
                <button onClick={clearFilters} className="mt-2 text-sm text-primary-600 hover:text-primary-700">Clear filters</button>
            </div>

            <p className="mb-6 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
                <span>
                    {filteredPolicies.length} {filteredPolicies.length === 1 ? 'document' : 'documents'}
                    {searchTerm && ` · matching "${searchTerm}"`}
                </span>
                {lastUpdated && <span className="text-xs text-slate-500">Coverage from 1 Jan 2025 · Data current as of {lastUpdated}</span>}
            </p>

            <div className="space-y-4">
                {currentPolicies.length === 0 ? (
                    <div className="rounded-md border border-slate-200 bg-white p-12 text-center">
                        <Search className="w-10 h-10 text-slate-300 mx-auto mb-4" />
                        <h2 className="text-base font-semibold text-slate-900 mb-1">No documents match your filters</h2>
                        <p className="text-sm text-slate-600 mb-4">Try removing a filter or broadening your search.</p>
                        <button onClick={clearFilters} className="text-sm text-primary-600 hover:text-primary-700 font-medium">Clear all filters</button>
                    </div>
                ) : currentPolicies.map((policy) => (
                    <article key={policy.id} className="rounded-md border border-slate-300 bg-white p-6 transition-colors hover:border-slate-400">
                        <div className="flex items-start justify-between gap-4">
                            <h2 className="text-base font-semibold leading-snug text-slate-900"><Link href={`/policy/${policy.id}`} prefetch={false} className="hover:text-primary-700">{policy.title}</Link></h2>
                            <span className="whitespace-nowrap text-sm text-slate-500 nums-tabular">{formatDate(policy.published_date)}</span>
                        </div>

                        <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{deptLabel(policy.dept)}</p>
                        <p className="mt-3 text-sm leading-relaxed text-slate-700">{policy.ai_summary}</p>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                            <PolicyTypeBadge type={policy.policy_type} />
                            <DocumentTypeBadge format={policy.format} />
                            <ClosingDate policy={policy} />
                            {policy.sector_focus && <NeutralBadge>{policy.sector_focus}</NeutralBadge>}
                        </div>

                        <div className="mt-4 flex items-center justify-end border-t border-slate-200 pt-4">
                            <a href={policy.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                                View document <ExternalLink className="w-4 h-4" />
                            </a>
                        </div>
                    </article>
                ))}
            </div>

            {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between bg-white rounded-lg shadow p-4">
                    <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">Previous</button>
                    <span className="text-sm text-gray-700">Page {currentPage} of {totalPages}</span>
                    <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">Next</button>
                </div>
            )}
        </div>
    );
}
