// Display details keyed by the department CODE stored in the DB (p.dept).
// Anything not listed still shows, with the code as its name.
export const DEPT_META: Record<string, { name: string; role: string }> = {
    DBIST:          { name: 'Business, Innovation, Science & Trade', role: 'AI growth, infrastructure & research' },
    DCMS:           { name: 'Digital, Culture, Media & Sport', role: 'Online safety, copyright & AI harms' },
    DSIT:           { name: 'Science, Innovation & Technology', role: 'Closed July 2026' },
    DBT:            { name: 'Business & Trade', role: 'Closed July 2026' },
    Cabinet_Office: { name: 'Cabinet Office', role: 'AI strategy & AI Security Institute' },
    No_10:          { name: "Prime Minister's Office", role: 'Central government' },
    ICO:            { name: "Information Commissioner's Office", role: 'Data protection & privacy' },
    CMA:            { name: 'Competition & Markets Authority', role: 'Competition oversight' },
    FCA:            { name: 'Financial Conduct Authority', role: 'Financial services' },
    Ofcom:          { name: 'Ofcom', role: 'Communications & online safety' },
    MHRA:           { name: 'Medicines & Healthcare products Regulatory Agency', role: 'AI medical devices' },
    IPO:            { name: 'Intellectual Property Office', role: 'Patents & copyright' },
    Ofqual:         { name: 'Ofqual', role: 'Exams & qualifications' },
    Home_Office:    { name: 'Home Office', role: 'Security & policing' },
    Treasury:       { name: 'HM Treasury', role: 'Economy & finance' },
    DHSC:           { name: 'Health & Social Care', role: 'Health & care' },
    DfE:            { name: 'Education', role: 'Education' },
};

export const deptLabel = (code?: string | null) => (code || '').replace(/_/g, ' ');
