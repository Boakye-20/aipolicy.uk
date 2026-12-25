import { ExternalLink } from 'lucide-react';

// Curated register of UK law that specifically regulates AI. Static editorial
// content, not ETL output: hard law changes rarely, and the feed below can't
// tell a statute from a press release. Each status was checked against the
// commencement notes on legislation.gov.uk; when you recheck, update CHECKED.
const CHECKED = '25 December 2026';

// 'In force' only if every AI provision described is in force.
const instruments: { name: string; citation: string; status: 'In force' | 'Partly in force'; date: string; effect: string; url: string }[] = [
    {
        name: 'Data Protection Act 2018 (Code of Practice on AI and Automated Decision-Making) Regulations 2026',
        citation: 'SI 2026/425',
        status: 'In force',
        date: 'Since 12 May 2026',
        effect: 'Requires the Information Commissioner to prepare a statutory code of practice on AI and automated decision-making. The code itself has not been published yet.',
        url: 'https://www.legislation.gov.uk/uksi/2026/425/made',
    },
    {
        name: 'Data (Use and Access) Act 2025',
        citation: '2025 c. 18',
        status: 'In force',
        date: 'Automated decisions: since 5 February 2026',
        effect: 'Replaces UK GDPR Article 22 with new automated decision-making rules and safeguards (Articles 22A to 22D); the ICO finalised its guidance on them in December 2026. Also makes it an offence to create intimate-image deepfakes of adults without consent (since 6 February 2026).',
        url: 'https://www.legislation.gov.uk/ukpga/2025/18',
    },
    {
        name: 'Crime and Policing Act 2026',
        citation: '2026 c. 20',
        status: 'Partly in force',
        date: 'Royal Assent 29 April 2026',
        effect: 'In force: the offence covering AI “nudification” tools (since 29 June 2026), and a power for ministers to bring AI services under the Online Safety Act. Not yet in force: the offence covering AI models built to generate child sexual abuse images.',
        url: 'https://www.legislation.gov.uk/ukpga/2026/20',
    },
    {
        name: 'Automated Vehicles Act 2024',
        citation: '2024 c. 10',
        status: 'Partly in force',
        date: 'Royal Assent 20 May 2024',
        effect: 'Sets the legal framework for self-driving vehicles. The core parts, on authorising vehicles and who is responsible when the vehicle drives itself, are not yet in force.',
        url: 'https://www.legislation.gov.uk/ukpga/2024/10',
    },
    {
        name: 'Online Safety Act 2023',
        citation: '2023 c. 50',
        status: 'In force',
        date: 'Safety duties: since 10 January 2024',
        effect: 'Safety duties enforced by Ofcom cover AI-generated content shared on regulated services, and some AI chatbots. Chatbots that only talk to one user and do not search the web are largely outside the Act; the government is consulting on bringing them in.',
        url: 'https://www.legislation.gov.uk/ukpga/2023/50',
    },
];

export default function StatutoryBaseline() {
    return (
        <div className="mb-8 rounded-md border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Key AI legislation
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                    The UK has no cross-sector AI Act. These are the main laws with AI-specific provisions;
                    no bill to create one is being taken forward by the government. Statuses checked {CHECKED} against legislation.gov.uk.
                </p>
            </div>
            <ul className="divide-y divide-slate-100">
                {instruments.map((i) => (
                    <li key={i.citation} className="px-5 py-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                            <a
                                href={i.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-baseline gap-1 text-sm font-medium text-slate-900 hover:text-primary-700"
                            >
                                {i.name}
                                <ExternalLink className="h-3 w-3 flex-none self-center text-slate-400" />
                            </a>
                            <span className="text-xs text-slate-500 nums-tabular">
                                <span className={`mr-2 inline-flex items-center gap-1.5 rounded border border-slate-300 px-2 py-0.5 font-medium ${i.status === 'In force' ? 'text-emerald-700' : 'text-amber-700'}`}>
                                    <span className={`h-1.5 w-1.5 rounded-full ${i.status === 'In force' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                    {i.status}
                                </span>
                                {i.citation} · {i.date}
                            </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-600">{i.effect}</p>
                    </li>
                ))}
            </ul>
        </div>
    );
}
