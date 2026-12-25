import { describe, expect, it } from 'vitest';
import { documentTypeCategory, documentTypeLabel } from '@/components/Badges';
import { withCurrentStatus } from '@/lib/status';
import { isRegulatoryDocument } from '@/lib/regulatory';
import { parseTopics } from '@/lib/topics';
import { inferFramework } from '@/lib/updates';

const doc = (over = {}) => ({ format: 'guidance', policy_type: 'Implementation Guidance', title: 'A document', dept: 'DfE', url: 'https://x', ...over });

describe('document types', () => {
    it('separates open from closed, for every type GOV.UK uses', () => {
        for (const f of ['open_consultation', 'open_call_for_evidence']) {
            expect(documentTypeCategory(f)).toBe('Open consultation');
            expect(documentTypeLabel(f)?.open).toBe(true);
        }
        for (const f of ['closed_consultation', 'consultation_outcome', 'closed_call_for_evidence', 'call_for_evidence_outcome']) {
            expect(documentTypeCategory(f)).toBe('Closed consultation');
            expect(documentTypeLabel(f)?.open).toBe(false);
        }
    });
    it('never shows a consultation as open after its deadline', () => {
        const past = new Date(Date.now() - 3 * 86400000);
        const future = new Date(Date.now() + 86400000);
        expect(withCurrentStatus({ format: 'open_consultation', closing_date: past }).format).toBe('closed_consultation');
        expect(withCurrentStatus({ format: 'open_call_for_evidence', closing_date: past }).format).toBe('closed_call_for_evidence');
        expect(withCurrentStatus({ format: 'open_consultation', closing_date: future }).format).toBe('open_consultation');
        expect(withCurrentStatus({ format: 'open_consultation', closing_date: null }).format).toBe('open_consultation');
    });
});

describe('regulatory documents', () => {
    it('includes rules, regulator guidance and AI consultations', () => {
        expect(isRegulatoryDocument(doc({ policy_type: 'Regulation & Compliance' }))).toBe(true);
        expect(isRegulatoryDocument(doc({ dept: 'ICO' }))).toBe(true);
        expect(isRegulatoryDocument(doc({ format: 'open_consultation', title: 'AI chatbots' }))).toBe(true);
    });
    it('leaves out news about rules, ordinary guidance and off-topic consultations', () => {
        expect(isRegulatoryDocument(doc({ policy_type: 'Regulation & Compliance', format: 'press_release' }))).toBe(false);
        expect(isRegulatoryDocument(doc())).toBe(false);
        // An application form for a regulator's sandbox, filed as guidance.
        expect(isRegulatoryDocument(doc({ dept: 'MHRA', policy_type: 'Strategy & Frameworks' }))).toBe(false);
        expect(isRegulatoryDocument(doc({ format: 'open_consultation', title: 'T Levels' }))).toBe(false);
    });
});

describe('topics', () => {
    it('merges spellings and drops departments and filler', () => {
        expect(parseTopics('Cybersecurity, cyber security, CMA, AI, Fraud')).toEqual(['cyber security', 'fraud']);
        expect(parseTopics(null)).toEqual([]);
    });
});

describe('updates feed', () => {
    it('only claims a framework the document gives evidence for', () => {
        expect(inferFramework('ICO', 'News', null, null)).toBe('UK ICO');
        expect(inferFramework('DfE', 'x', null, 'data privacy, schools')).toBe('UK DPA/GDPR');
        expect(inferFramework('DBIST', 'Partial application of the EU AI Act in Northern Ireland', null, null)).toBe('EU AI Act');
        expect(inferFramework('DBIST', 'Funding for chips', 'investment', 'semiconductors')).toBeNull();
        // "advisory" and "supervisor" contain "iso".
        expect(inferFramework('DBIST', 'x', 'advisory panel', 'supervisory')).toBeNull();
    });
});
