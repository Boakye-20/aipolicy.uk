import { getPolicies, LIST_FIELDS } from '@/lib/data';
import { deptLabel } from '@/lib/departments';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

const esc = (s: string) =>
    s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');

// The 50 newest documents, for feed readers and RSS-to-email services.
export async function GET() {
    const policies = (await getPolicies({}, { ...LIST_FIELDS, ai_summary: true })).slice(0, 50);
    const items = policies.map((p) => `<item>
<title>${esc(`${deptLabel(p.dept)}: ${p.title}`)}</title>
<link>${SITE_URL}/policy/${p.id}</link>
<guid isPermaLink="true">${SITE_URL}/policy/${p.id}</guid>
<pubDate>${new Date(p.published_date).toUTCString()}</pubDate>
<description>${esc(p.ai_summary || '')}</description>
</item>`);
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>UK AI Policy Tracker</title>
<link>${SITE_URL}</link>
<description>New UK AI policy, regulation, consultations and guidance.</description>
<language>en-gb</language>
${items.join('\n')}
</channel></rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
