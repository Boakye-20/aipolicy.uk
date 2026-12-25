// Rules for the /updates.json feed read by the AI Compliance Tool.
import { parseTopics } from '@/lib/topics';

// The compliance framework a document is evidence about, or null when nothing
// in it says so. A government department publishing about AI is not by itself
// evidence of a data protection change.
export function inferFramework(dept: string | null, title: string, primaryTopic: string | null, keyTopics: string | null): string | null {
    const text = `${title} ${primaryTopic || ''} ${keyTopics || ''}`.toLowerCase();
    if (/\beu ai act\b|\bregulation 2024\/1689\b/.test(text)) return 'EU AI Act';
    if (/\biso\b|\b42001\b/.test(text)) return 'ISO 42001';
    if (dept === 'ICO') return 'UK ICO';
    if (/\bgdpr\b|\bdata protection\b|\bautomated decision/.test(text) || parseTopics(keyTopics).includes('data protection')) {
        return 'UK DPA/GDPR';
    }
    return null;
}
