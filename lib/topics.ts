// The model writes topics as free text, so one subject arrives under several
// spellings. These are merged, and labels that name a body or say nothing
// (every document here is about "ai" and "uk government") are dropped.
const MERGE: Record<string, string> = {
    'cybersecurity': 'cyber security',
    'ai cybersecurity': 'cyber security',
    'ai cyber security': 'cyber security',
    'government cybersecurity': 'cyber security',
    'data privacy': 'data protection',
    'privacy': 'data protection',
    'data compliance': 'data protection',
    'gdpr': 'data protection',
    'gdpr compliance': 'data protection',
    'uk gdpr': 'data protection',
    'artificial intelligence regulation': 'ai regulation',
    'ai regulations': 'ai regulation',
    'ai rules': 'ai regulation',
    'regulatory frameworks': 'regulatory framework',
    'automated decision making': 'automated decision-making',
    'facial recognition technology': 'facial recognition',
    'large language model': 'large language models',
    'llm': 'large language models',
    'llms': 'large language models',
    'generative artificial intelligence': 'generative ai',
    'ai agents': 'agentic ai',
    'ai chatbot': 'ai chatbots',
    'chatbots': 'ai chatbots',
    'chatbot': 'ai chatbots',
    'deepfake': 'deepfakes',
    'ai tool': 'ai tools',
    'skills training': 'skills development',
    'ai training': 'ai skills',
    'workforce': 'workforce development',
    'uk workforce': 'workforce development',
    'research project': 'research',
    'research findings': 'research',
    'education technology': 'edtech',
    'ai education': 'ai in education',
    'healthcare ai': 'ai in healthcare',
    'international collaboration': 'international cooperation',
    'public sector': 'public services',
    'public service': 'public services',
    'government funding': 'funding',
    'funding opportunity': 'funding opportunities',
    'government initiatives': 'government initiative',
    'ai opportunities action plan': 'ai action plan',
    'child protection': 'child safety',
    'ai deployment': 'ai adoption',
    'ai implementation': 'ai adoption',
    'ai integration': 'ai adoption',
    'ai development': 'ai innovation',
    'regulatory compliance': 'compliance',
    'ai compliance': 'compliance',
    'competition': 'competition law',
};

const DROP = new Set([
    'ai', 'artificial intelligence', 'ai technology', 'ai technologies', 'ai systems', 'uk', 'uk government',
    'government', 'policy', 'government policy', 'technology', 'guidance', 'regulation', 'regulations',
    'cma', 'ico', 'fca', 'ofcom', 'mhra', 'ipo', 'ofqual', 'dsit', 'dbist', 'dcms', 'dbt', 'dhsc', 'dfe',
    'cabinet office', 'home office', 'hm treasury', 'treasury',
]);

export function parseTopics(keyTopics?: string | null): string[] {
    const topics = (keyTopics || '')
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
        .map((t) => MERGE[t] ?? t)
        .filter((t) => !DROP.has(t));
    return [...new Set(topics)];
}
