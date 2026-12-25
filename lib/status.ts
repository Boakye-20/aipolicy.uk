// Deadlines pass between weekly runs, so a consultation is never shown as open
// after its closing date, whatever the stored type says.
export function withCurrentStatus<T extends { format?: string | null; closing_date?: Date | null }>(p: T): T {
    if (p.closing_date && p.closing_date.getTime() + 86400000 <= Date.now()) {
        if (p.format === 'open_consultation') return { ...p, format: 'closed_consultation' };
        if (p.format === 'open_call_for_evidence' || p.format === 'call_for_evidence') {
            return { ...p, format: 'closed_call_for_evidence' };
        }
    }
    return p;
}
