import type { MetadataRoute } from 'next';
import { getPolicies } from '@/lib/data';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

const PAGES = ['', '/policy-explorer', '/regulations', '/departments', '/analytics', '/topics', '/about', '/privacy'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const policies = await getPolicies({}, { id: true, published_date: true });
    return [
        ...PAGES.map((path) => ({ url: `${SITE_URL}${path}` })),
        ...policies.map((p) => ({ url: `${SITE_URL}/policy/${p.id}`, lastModified: p.published_date })),
    ];
}
