import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { inferFramework } from '@/lib/updates';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const policies = await prisma.policy.findMany({
            // Undated rows are left out: there is no honest date to give them.
            where: { status: 'live', published_date: { not: null } },
            orderBy: { published_date: 'desc' },
            take: 50,
            select: {
                id: true,
                title: true,
                dept: true,
                primary_topic: true,
                key_topics: true,
                published_date: true,
                url: true,
            },
        });

        const updates = policies.map((p) => ({
            id: p.id,
            title: p.title,
            framework: inferFramework(p.dept, p.title, p.primary_topic, p.key_topics),
            date: p.published_date!.toISOString().split('T')[0],
            url: p.url || undefined,
        }));

        return NextResponse.json(
            { updates },
            {
                headers: {
                    'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=600',
                },
            },
        );
    } catch (error) {
        console.error('Error generating updates feed:', error);
        return NextResponse.json(
            { updates: [], error: 'Failed to generate updates feed' },
            { status: 500 },
        );
    }
}
