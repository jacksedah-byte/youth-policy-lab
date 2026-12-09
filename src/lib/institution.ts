/**
 * Institutional content model for the Kenya Policy & Governance Lab.
 *
 * This file holds the Lab's own programme architecture — clusters,
 * research programmes, mandates, priority themes, values, approach and
 * policy pages. It contains no research findings, no statistics and no
 * named appointments: those enter the platform only through the database,
 * after verification and approval.
 */

export const INSTITUTION = {
  /** Configurable until the final name is confirmed. The studio key
   *  `brand.name` overrides this at runtime. */
  name: "Kenya Policy & Governance Lab",
  shortName: "Policy & Governance Lab",
  descriptor:
    "An independent, Africa-centred policy research and governance initiative examining the policies, institutions and systems shaping Kenya, Africa and the wider world.",
  slogan: "IDEAS. EVIDENCE. IMPACT.",
  approach: "RESEARCH. ANALYSE. MONITOR. CONVENE. RECOMMEND.",
  /** Status labels used across the platform so no development state is
   *  ever presented as a finished research result. */
  dataStatusNote:
    "Records appear on this platform only after an editor has verified a source and approved publication. Where work is in development, the page says so instead of showing an estimate.",
};

export interface Programme {
  slug: string;
  number: number;
  title: string;
  clusterId: string;
  summary: string;
  mandate: string;
  questions: string[];
  themes: string[];
  outputs: string[];
  flagship?: boolean;
}

export interface Cluster {
  id: string;
  title: string;
  short: string;
  summary: string;
  programmes: string[];
}

export const CLUSTERS: Cluster[] = [
  {
    id: "governance-institutions",
    title: "Governance and Public Institutions",
    short: "Governance",
    summary:
      "How the state organises itself: policy formulation and delivery, public administration, devolution, accountability and the constitutional order that binds them.",
    programmes: ["public-policy-institutions", "democracy-constitutional-affairs"],
  },
  {
    id: "economy-human-development",
    title: "Economy and Human Development",
    short: "Economy & society",
    summary:
      "The fiscal, economic and social foundations of public welfare: public finance, development financing, labour markets, education, health, social protection and inclusion.",
    programmes: ["economic-policy", "social-policy"],
  },
  {
    id: "international-strategic-affairs",
    title: "International and Strategic Affairs",
    short: "International",
    summary:
      "Kenya and Africa in the world: diplomacy, multilateral engagement, regional integration, peace, security and geopolitical risk.",
    programmes: ["international-relations", "peace-security"],
  },
  {
    id: "future-inclusive-governance",
    title: "Future and Inclusive Governance",
    short: "Future & inclusion",
    summary:
      "The frontier questions: artificial intelligence and digital governance, climate and natural resources, and the inclusion of youth and other under-represented groups.",
    programmes: ["technology-ai", "climate-environment", "youth-inclusion"],
  },
];

export const PROGRAMMES: Programme[] = [
  {
    slug: "public-policy-institutions",
    number: 1,
    title: "Public Policy and Institutional Governance",
    clusterId: "governance-institutions",
    summary:
      "Public administration, institutional performance, policy formulation and delivery, regulatory governance and devolution.",
    mandate:
      "To examine how Kenyan public institutions make, implement and account for policy — and to identify where institutional design, capacity or coordination weakens delivery.",
    questions: [
      "Where does a policy break down between adoption and delivery, and which institution carries the gap?",
      "How do county and national governments coordinate mandates that cut across both levels?",
      "Which institutional reforms have measurably changed public service delivery?",
      "How is regulatory governance exercised, and with what accountability?",
      "What capacity, staffing and data constraints shape implementation?",
    ],
    themes: [
      "Public administration",
      "Institutional performance",
      "Public sector reform",
      "Policy formulation and implementation",
      "Service delivery",
      "Regulatory governance",
      "Institutional accountability",
      "Devolution and county governance",
      "Public sector innovation",
      "Government effectiveness",
    ],
    outputs: [
      "Kenya Public Policy Monitor",
      "State of Governance in Kenya Report",
      "County Governance and Development Tracker",
      "Public Institutions Accountability Assessment",
      "Kenya Policy Implementation Review",
    ],
  },
  {
    slug: "democracy-constitutional-affairs",
    number: 2,
    title: "Democracy, Politics and Constitutional Affairs",
    clusterId: "governance-institutions",
    summary:
      "Democratic governance, constitutional implementation, electoral systems, parliamentary accountability and public trust.",
    mandate:
      "To track how constitutional promises become institutional practice — through elections, parliament, the judiciary, parties and the civic space that holds them together.",
    questions: [
      "How completely has the 2010 constitutional order been implemented, and where does it stall?",
      "What does parliamentary scrutiny of the executive actually produce?",
      "How do electoral system choices shape representation and legitimacy?",
      "Where is civic space narrowing or widening, and under what instruments?",
      "What explains public trust in institutions, and how is it measured responsibly?",
    ],
    themes: [
      "Democratic governance",
      "Constitutional implementation",
      "Electoral systems",
      "Parliamentary accountability",
      "Political parties",
      "Judicial institutions",
      "Public trust",
      "Civic participation",
      "Political communication",
      "Civic space",
      "Rule of law",
      "Institutional legitimacy",
    ],
    outputs: [
      "Kenya Democracy Monitor",
      "Public Trust and Institutional Legitimacy Study",
      "Parliamentary Accountability Tracker",
      "Kenya Constitutional Governance Review",
      "Kenya Digital Public Discourse Report",
    ],
  },
  {
    slug: "economic-policy",
    number: 3,
    title: "Economic Policy, Political Economy and Development",
    clusterId: "economy-human-development",
    summary:
      "Macroeconomic policy, public finance, debt, development financing, trade, employment and economic transformation.",
    mandate:
      "To read Kenya's economic choices politically as well as technically — who pays, who benefits, and which institutions decide.",
    questions: [
      "How transparent and accountable is budget formulation and execution?",
      "What does the debt profile imply for policy space and service delivery?",
      "Which development financing instruments carry hidden fiscal or governance costs?",
      "How does the informal economy interact with tax and labour policy?",
      "What would industrial policy need to do to shift employment patterns?",
    ],
    themes: [
      "Macroeconomic policy",
      "Public finance and fiscal governance",
      "Taxation",
      "National debt",
      "Development financing",
      "Trade and investment",
      "Employment and labour markets",
      "Informal economies",
      "Inequality",
      "Industrial policy",
      "Economic transformation",
      "Regional economic integration",
    ],
    outputs: [
      "Kenya Economic Policy Monitor",
      "Public Finance and Budget Accountability Report",
      "Kenya Development Financing Tracker",
      "Employment and Labour Market Policy Review",
      "East African Economic Integration Review",
    ],
  },
  {
    slug: "social-policy",
    number: 4,
    title: "Social Policy and Human Development",
    clusterId: "economy-human-development",
    summary:
      "Education, health, social protection, housing, gender and disability inclusion, demography and access to services.",
    mandate:
      "To test whether social policy reaches people — and to examine the financing, targeting and institutional arrangements that decide who is served.",
    questions: [
      "Where do social sector budgets fail to translate into outcomes?",
      "How well do social protection instruments cover the people they target?",
      "What does access look like outside major urban centres?",
      "How are gender and disability inclusion written into policy, and delivered?",
      "How does demographic change reshape demand for services?",
    ],
    themes: [
      "Education policy",
      "Health policy",
      "Social protection",
      "Poverty and inequality",
      "Housing",
      "Gender and inclusion",
      "Demographic change and population policy",
      "Disability inclusion",
      "Human development",
      "Access to public services",
    ],
    outputs: [
      "Kenya Human Development Policy Review",
      "Social Protection Policy Monitor",
      "Education Policy and Outcomes Report",
      "Kenya Social Development Monitor",
    ],
  },
  {
    slug: "international-relations",
    number: 5,
    title: "International Relations, Diplomacy and Foreign Policy",
    clusterId: "international-strategic-affairs",
    summary:
      "Kenyan foreign policy, African diplomacy, multilateral institutions, global governance and regional integration.",
    mandate:
      "To examine how Kenya and African states pursue influence — bilaterally, regionally and inside multilateral systems — and what that influence delivers.",
    questions: [
      "What interests does Kenya's foreign policy actually pursue, and through which institutions?",
      "How effective is African engagement with multilateral bodies, including reform agendas?",
      "What does regional integration deliver beyond signed protocols?",
      "How do global power transitions alter African bargaining positions?",
      "Where does development diplomacy overlap with commercial and security interests?",
    ],
    themes: [
      "Kenyan foreign policy",
      "African diplomacy",
      "Bilateral relations",
      "Multilateral institutions",
      "Global governance",
      "International cooperation",
      "International law",
      "Regional integration",
      "Development diplomacy",
      "International political economy",
      "Global power transitions",
    ],
    outputs: [
      "Kenya Foreign Policy Monitor",
      "Africa in Global Governance Report",
      "African Multilateral Engagement Review",
      "East African Regional Integration Assessment",
    ],
  },
  {
    slug: "peace-security",
    number: 6,
    title: "Peace, Security and Geopolitics",
    clusterId: "international-strategic-affairs",
    summary:
      "National and regional security, conflict prevention, peacebuilding, migration, maritime and cyber security.",
    mandate:
      "To analyse security as a governance problem — with institutions, mandates, oversight and human consequences.",
    questions: [
      "Which conflict risks in the region are structural, and which are political?",
      "How is security oversight exercised, and by whom?",
      "What does human security look like beyond state-centred threat assessment?",
      "How do migration and displacement interact with local governance capacity?",
      "What governance gaps exist in cyber and maritime security?",
    ],
    themes: [
      "National security",
      "Regional security",
      "Conflict prevention",
      "Peacebuilding",
      "Geopolitical developments",
      "Terrorism prevention",
      "Human security",
      "Migration and displacement",
      "Maritime security",
      "Cybersecurity governance",
      "Security institutions",
      "Conflict-sensitive development",
    ],
    outputs: [
      "East Africa Peace and Security Monitor",
      "Horn of Africa Strategic Outlook",
      "Kenya Human Security Review",
      "African Geopolitical Risk Analysis",
    ],
  },
  {
    slug: "technology-ai",
    number: 7,
    title: "Technology, Artificial Intelligence and Digital Governance",
    clusterId: "future-inclusive-governance",
    summary:
      "AI policy and regulation, data governance, digital rights, digital public infrastructure, platform and algorithmic accountability.",
    mandate:
      "To build the evidence base for African AI and digital governance — separating enacted law from drafts, announcements and proposals, and saying which is which.",
    questions: [
      "Which African states have enacted AI or data law, and which have only announced intent?",
      "How are AI institutions resourced and mandated?",
      "What accountability exists for algorithmic decisions in public services?",
      "How does digital public infrastructure change state–citizen relations?",
      "Where do digital rights protections fall short in practice?",
    ],
    themes: [
      "Artificial intelligence policy",
      "AI regulation",
      "Data governance",
      "Digital rights",
      "Digital public infrastructure",
      "Cybersecurity policy",
      "Platform governance",
      "Digital democracy",
      "Emerging technologies",
      "Algorithmic accountability",
      "Digital transformation",
      "Technology and public administration",
    ],
    outputs: [
      "Africa AI Policy Atlas",
      "Kenya AI Governance Monitor",
      "Africa AI Governance Report",
      "African Digital Governance Review",
      "AI Regulatory Landscape",
      "Comparative AI Policy Assessments",
    ],
    flagship: true,
  },
  {
    slug: "climate-environment",
    number: 8,
    title: "Climate, Environment and Natural Resource Governance",
    clusterId: "future-inclusive-governance",
    summary:
      "Climate policy and finance, environmental regulation, energy transition, water, land, food security and environmental justice.",
    mandate:
      "To examine how climate commitments are financed, governed and accounted for — and who carries the cost of the transition.",
    questions: [
      "Where does climate finance enter the budget, and how is it tracked?",
      "How do land and water governance disputes reach resolution?",
      "What does the energy transition mean for county economies?",
      "How is environmental justice enforced in law and practice?",
      "Which climate commitments carry credible implementation plans?",
    ],
    themes: [
      "Climate policy",
      "Climate finance",
      "Environmental regulation",
      "Natural resource management",
      "Energy transitions",
      "Water governance",
      "Land governance",
      "Food security",
      "Environmental justice",
      "Climate diplomacy",
      "Sustainable development",
    ],
    outputs: [
      "Kenya Climate Policy Monitor",
      "Africa Climate Governance Review",
      "Climate Finance Accountability Report",
      "Natural Resource Governance Assessment",
    ],
  },
  {
    slug: "youth-inclusion",
    number: 9,
    title: "Youth, Inclusion and Intergenerational Governance",
    clusterId: "future-inclusive-governance",
    summary:
      "Youth participation and representation, youth employment policy, intergenerational equity and institutional access.",
    mandate:
      "To continue the Lab's founding work on participation — treated as one programme among nine, and held to the same evidentiary standard as every other.",
    questions: [
      "When does youth presence in an institution convert into influence?",
      "Which participation mechanisms are mandated, funded and reported on?",
      "How do employment and inclusion policies reach young people outside cities?",
      "What would intergenerational equity mean in fiscal terms?",
      "How does African youth participation in multilateral governance work in practice?",
    ],
    themes: [
      "Youth participation",
      "Youth political representation",
      "Youth employment policy",
      "Intergenerational equity",
      "Youth co-leadership",
      "Civic engagement",
      "Disability inclusion",
      "Gender inclusion",
      "Institutional access",
      "Participation in multilateral governance",
      "Youth policy implementation",
    ],
    outputs: [
      "Kenya Youth Governance Assessment",
      "Africa Youth Participation Scorecard",
      "Youth Policy Access Atlas",
      "Youth Co-leadership Framework",
      "Inclusion and Representation Review",
    ],
  },
];

export const PROGRAMME_BY_SLUG = new Map(PROGRAMMES.map((p) => [p.slug, p]));
export const CLUSTER_BY_ID = new Map(CLUSTERS.map((c) => [c.id, c]));

export function programmesInCluster(clusterId: string): Programme[] {
  return PROGRAMMES.filter((p) => p.clusterId === clusterId);
}

export function programmeTitle(slug: string | undefined): string {
  if (!slug) return "Unassigned programme";
  return PROGRAMME_BY_SLUG.get(slug)?.title ?? slug;
}

export const VALUES = [
  { title: "Research independence", body: "Conclusions follow the evidence, not the funder, the client or the audience." },
  { title: "Intellectual integrity", body: "We state what we know, what we do not know and how the difference was established." },
  { title: "Evidence and rigour", body: "Claims carry sources, methods and dates. Assertion is not analysis." },
  { title: "Transparency", body: "Methods, funding and corrections are published, not disclosed only on request." },
  { title: "Accountability", body: "The Lab answers for its work to the public it studies and serves." },
  { title: "Inclusivity", body: "Research design asks who is absent and why, including in our own convenings." },
  { title: "African perspectives", body: "Africa is the analytical centre, not a case study in someone else's framework." },
  { title: "Interdisciplinary thinking", body: "Policy problems do not respect departmental boundaries; neither does our work." },
  { title: "Public interest", body: "The work is judged by whether it improves public decision-making." },
  { title: "Innovation", body: "New methods and technologies are adopted where they add evidence, not decoration." },
];

export const APPROACH = [
  {
    step: "01",
    title: "Research",
    body: "Generate credible evidence and original analysis across nine programmes and four clusters.",
  },
  {
    step: "02",
    title: "Analyse",
    body: "Examine policies, institutions and emerging issues against stated criteria and comparative evidence.",
  },
  {
    step: "03",
    title: "Monitor",
    body: "Track implementation, institutional performance and governance developments over time.",
  },
  {
    step: "04",
    title: "Convene",
    body: "Bring researchers, policymakers, practitioners and citizens into structured dialogue.",
  },
  {
    step: "05",
    title: "Recommend",
    body: "Translate evidence into practical, costed and politically realistic recommendations.",
  },
];

export const GEOGRAPHIES = [
  {
    id: "kenya",
    title: "Kenya",
    role: "Primary research and institutional focus",
    body: "The Lab's home base and deepest research commitment: national policy, county governance, public finance, institutions and the constitutional order. Kenya is where the Lab's monitoring instruments are built first and tested hardest.",
    focus: [
      "National policy and legislative tracking",
      "County governance and devolution",
      "Public finance and budget accountability",
      "Institutional performance and reform",
    ],
  },
  {
    id: "east-africa",
    title: "East Africa",
    role: "Regional comparison and integration",
    body: "Regional integration, security, trade and mobility are decided at a level above the state. The Lab follows the East African Community, regional security arrangements and cross-border policy questions as its first comparative layer.",
    focus: [
      "East African Community integration",
      "Regional peace and security",
      "Trade, mobility and labour",
      "Comparative county and national governance",
    ],
  },
  {
    id: "africa",
    title: "Africa",
    role: "Continental comparison and policy intelligence",
    body: "Continental institutions, the African Union system, comparative policy regimes and the AI governance landscape. African records are compared with each other before they are compared with the world.",
    focus: [
      "African Union and continental governance",
      "Comparative policy regimes",
      "AI and digital governance across the continent",
      "Youth participation and representation",
    ],
  },
  {
    id: "global",
    title: "Global",
    role: "International developments and comparative policy",
    body: "Multilateral institutions, global regulatory developments and power transitions that shape African policy space. Global comparison exists to inform African decisions, not to benchmark Africa against an external norm.",
    focus: [
      "Multilateral institutions and reform",
      "Global AI and technology regulation",
      "International political economy",
      "Development finance and climate diplomacy",
    ],
  },
];

export const PUBLICATION_TYPES = [
  "Research report",
  "Policy brief",
  "Working paper",
  "Discussion paper",
  "Issue brief",
  "Governance assessment",
  "Country report",
  "Regional report",
  "Research article",
  "Policy commentary",
  "Opinion and analysis",
  "Data report",
  "Annual outlook",
  "Conference paper",
  "Institutional review",
];

export const EDITORIAL_CATEGORIES = [
  "Policy Analysis",
  "Governance Commentary",
  "Kenya Perspectives",
  "African Affairs",
  "International Relations",
  "Diplomacy and Foreign Policy",
  "Economic Affairs",
  "Technology and AI",
  "Climate and Environment",
  "Democracy and Institutions",
  "Youth and Inclusion",
];

export const EVENT_CATEGORIES = [
  "Policy dialogue",
  "Research roundtable",
  "Public policy forum",
  "Expert discussion",
  "Academic conference",
  "Public lecture",
  "Stakeholder consultation",
  "Research dissemination",
  "Webinar",
  "Closed-door policy discussion",
];

export const OPPORTUNITY_TYPES = [
  "Research fellowship",
  "Visiting fellowship",
  "Associate researcher",
  "Research internship",
  "Policy writing",
  "Research assistant",
  "Academic collaboration",
  "Guest contribution",
  "Volunteer",
  "Event participation",
];

export const PARTNERSHIP_TYPES = [
  "Research collaboration",
  "Institutional partnership",
  "Joint publications",
  "Research funding",
  "Policy dialogues and convenings",
  "Data and knowledge partnership",
  "Academic collaboration",
  "Fellowship and internship partnership",
  "Technical and advisory collaboration",
];

export const ORGANISATION_TYPES = [
  "University",
  "Research institution",
  "Think tank",
  "Government institution",
  "Regional or continental body",
  "International organisation",
  "Civil society",
  "Development agency",
  "Foundation",
  "Embassy or diplomatic mission",
  "Private sector",
  "Independent researcher",
];

export const ENQUIRY_CATEGORIES = [
  "General enquiry",
  "Research enquiry",
  "Media enquiry",
  "Partnership enquiry",
  "Fellowship enquiry",
  "Event enquiry",
];

export const PEOPLE_TIERS = [
  { id: "leadership", title: "Leadership" },
  { id: "research", title: "Research and programme leadership" },
  { id: "fellows", title: "Fellows and associates" },
  { id: "advisory", title: "Advisory council" },
  { id: "contributors", title: "Contributors" },
];

export const GENDER_LABELS: Record<string, string> = {};
