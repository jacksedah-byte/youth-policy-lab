/**
 * Starter content for the inaugural Kenya Policy Dialogues edition.
 *
 * Nothing here is an announcement: no speaker, partner, date or venue is
 * asserted. Tracks, proposed sessions and package structures are editorial
 * scaffolding that an administrator reviews and publishes deliberately.
 */

export const EDITION_2027 = {
  slug: "2027",
  title: "Kenya Policy Dialogues 2027",
  editionLabel: "Inaugural edition",
  theme: "The State of Policy, Governance and Development in Kenya",
  tagline: "Conversations That Shape Policy. Ideas That Influence Change.",
  summary:
    "An independent platform bringing together policymakers, researchers, institutions and citizens to examine the ideas, policies and decisions shaping Kenya's future.",
  organiser: "Kenya Policy & Governance Lab",
  status: "proposed",
  city: "Nairobi",
  country: "Kenya",
  format:
    "A multidisciplinary policy convening: keynote conversations, moderated panels, expert roundtables and audience engagement.",
  registrationOpen: true,
  registrationStatusLabel: "Registering interest",
  waitlistEnabled: true,
  programmePublished: false,
  programmeNote:
    "The programme below is provisional. Sessions, timings and contributors are confirmed only when published here.",
};

export const TRACKS = [
  {
    slug: "governance-democracy-accountability",
    track: 1,
    title: "Governance, Democracy and Institutional Accountability",
    shortTitle: "Governance & Accountability",
    summary:
      "How Kenya's constitutional order, institutions and accountability systems perform under pressure — and where reform is needed.",
    context:
      "Constitutional implementation has reshaped the architecture of the Kenyan state: devolved government, an independent judiciary, a bicameral legislature and an expanded bill of rights. The open question is not the design of these institutions but their performance. Public trust, oversight capacity, civic space and the quality of public participation determine whether constitutional promises become lived practice.",
    guidingQuestion:
      "How can Kenya strengthen the institutions, accountability systems and democratic practices that underpin effective governance?",
    topics: [
      "The state of democratic governance",
      "Constitutional implementation",
      "Institutional effectiveness",
      "Public trust",
      "Accountability",
      "Parliamentary oversight",
      "Judicial independence",
      "Public participation",
      "Devolution",
      "Civic space",
      "Institutional reform",
    ],
    questions: [
      "Where has constitutional implementation advanced, and where has it stalled?",
      "What makes oversight institutions effective in practice rather than on paper?",
      "How can public participation move beyond consultation to influence?",
      "What does devolution reveal about intergovernmental coordination?",
    ],
  },
  {
    slug: "economic-policy-public-finance",
    track: 2,
    title: "Economic Policy, Public Finance and Development",
    shortTitle: "Economy & Public Finance",
    summary:
      "Fiscal sustainability, debt, jobs and the policy choices that determine whether growth becomes inclusive development.",
    context:
      "Kenya's economic trajectory is shaped by fiscal pressure, debt service, a large informal economy and uneven access to opportunity. Policy choices on taxation, expenditure, investment and industrial development will decide whether growth translates into livelihoods. County economies add a second layer of decisions that rarely receive national attention.",
    guidingQuestion:
      "What policy choices are necessary to support sustainable, inclusive and resilient economic development?",
    topics: [
      "Kenya's economic direction",
      "Public finance and fiscal sustainability",
      "National debt",
      "Tax policy",
      "Employment and livelihoods",
      "Industrial development",
      "Investment",
      "Inequality",
      "Economic inclusion",
      "Development financing",
      "County economic development",
    ],
    questions: [
      "Which fiscal choices protect stability without suppressing growth?",
      "How should development financing be structured and accounted for?",
      "What industrial and employment policies can absorb a growing labour force?",
      "How can county economies be connected to national development priorities?",
    ],
  },
  {
    slug: "international-relations-diplomacy",
    track: 3,
    title: "International Relations, Diplomacy and Kenya's Global Position",
    shortTitle: "Kenya & the World",
    summary:
      "Foreign policy, regional integration and Kenya's role in a shifting multilateral system.",
    context:
      "Kenya's diplomacy carries weight beyond its economic size: mediation, peace operations, continental institutions and a growing profile in global governance. At the same time, regional integration remains uneven and global power transitions create new bargaining conditions for African states.",
    guidingQuestion:
      "How should Kenya navigate an evolving international system while advancing its national and continental interests?",
    topics: [
      "Kenya's foreign policy",
      "Regional integration",
      "East African cooperation",
      "African Union engagement",
      "Multilateral diplomacy",
      "Global power transitions",
      "Trade diplomacy",
      "Development cooperation",
      "International partnerships",
      "Kenya's role in global governance",
    ],
    questions: [
      "What should Kenya's foreign policy priorities be over the next decade?",
      "How can regional integration deliver measurable economic benefits?",
      "What institutional capacity does diplomacy require in a fragmented order?",
      "How should Kenya balance bilateral partnerships with continental positions?",
    ],
  },
  {
    slug: "technology-ai-governance",
    track: 4,
    title: "Technology, Artificial Intelligence and the Future of Governance",
    shortTitle: "Technology & AI",
    summary:
      "Digital public infrastructure, AI governance and the rules that decide whether technology serves the public interest.",
    context:
      "Kenya has built one of the most active digital economies in Africa, with digital public infrastructure reaching citizens at scale. The next phase — artificial intelligence, data governance, algorithmic accountability and cybersecurity — will test whether regulation can keep pace without suppressing innovation.",
    guidingQuestion:
      "How can Kenya govern technological transformation while ensuring innovation, accountability and public interest?",
    topics: [
      "AI governance",
      "Digital public infrastructure",
      "Data protection",
      "Digital rights",
      "Public sector digitalisation",
      "Emerging technologies",
      "Algorithmic accountability",
      "Cybersecurity governance",
      "Digital democracy",
      "Technology regulation",
    ],
    questions: [
      "What regulatory architecture fits Kenya's AI and data landscape?",
      "How should public sector digitalisation be procured and governed?",
      "What accountability exists for algorithmic decision-making?",
      "How can digital rights be protected without slowing innovation?",
    ],
  },
  {
    slug: "climate-environment-sustainable-development",
    track: 5,
    title: "Climate, Environment and Sustainable Development",
    shortTitle: "Climate & Environment",
    summary:
      "Adaptation, climate finance and the governance frameworks needed for a resilient future.",
    context:
      "Climate risk is now a fiscal and institutional question, not only an environmental one. Drought and flood cycles affect food systems, energy, water security and county budgets. Climate finance offers opportunity, but only if governance can absorb and account for it.",
    guidingQuestion:
      "What governance and policy frameworks can accelerate a just, sustainable and climate-resilient future?",
    topics: [
      "Climate adaptation",
      "Climate finance",
      "Energy transitions",
      "Environmental governance",
      "Water security",
      "Food systems",
      "Natural resource management",
      "Climate diplomacy",
      "Environmental justice",
      "Sustainable development",
    ],
    questions: [
      "How should climate finance be governed and accounted for?",
      "What adaptation policy works at county level?",
      "How can energy transition planning protect livelihoods?",
      "What institutional arrangements support environmental justice?",
    ],
  },
  {
    slug: "social-development-youth-inclusion",
    track: 6,
    title: "Social Development, Youth and Intergenerational Inclusion",
    shortTitle: "Society & Youth",
    summary:
      "Education, health, social protection and the question of opportunity across generations.",
    context:
      "Kenya's population is young, but the institutions that shape opportunity — education, health, social protection and labour markets — were designed for a different demographic and economic reality. Intergenerational equity is now a policy question with fiscal consequences.",
    guidingQuestion:
      "How can public policy deliver more inclusive development and create meaningful opportunities across generations?",
    topics: [
      "Education",
      "Health",
      "Social protection",
      "Employment",
      "Gender and inclusion",
      "Disability inclusion",
      "Youth participation",
      "Intergenerational equity",
      "Human development",
      "Access to opportunity",
    ],
    questions: [
      "Which social protection instruments deliver the strongest outcomes?",
      "How should education policy respond to labour market change?",
      "What does intergenerational equity require of fiscal policy?",
      "How can youth participation move from symbolism to influence?",
    ],
  },
];

export const PROPOSED_SESSIONS = [
  {
    slug: "opening-state-of-policy-and-governance",
    title: "Opening session: The State of Policy and Governance in Kenya",
    description:
      "An introduction to the national policy landscape, institutional performance and the case for evidence-informed public decision-making.",
    format: "opening",
    themeSlug: undefined as string | undefined,
    objectives: [
      "Frame the questions that run through every track",
      "Set the evidentiary standard for the convening",
      "Introduce the intended outputs of the dialogue",
    ],
    policyQuestions: [
      "What defines the current state of policy and governance in Kenya?",
      "Where does evidence enter — or fail to enter — public decisions?",
    ],
  },
  {
    slug: "session-one-governance-accountability",
    title: "Session One: Governance, Democracy and Institutional Accountability",
    description:
      "An examination of institutions, constitutional governance, democratic accountability and public trust.",
    format: "panel",
    themeSlug: "governance-democracy-accountability",
    objectives: [
      "Assess institutional performance against constitutional intent",
      "Identify practical accountability reforms",
    ],
    policyQuestions: [
      "Which accountability mechanisms work in practice?",
      "How can public participation influence decisions?",
    ],
  },
  {
    slug: "session-two-economic-future",
    title: "Session Two: Kenya's Economic Future and Development Choices",
    description:
      "A conversation on economic policy, public finance, employment, development financing and sustainable economic transformation.",
    format: "plenary",
    themeSlug: "economic-policy-public-finance",
    objectives: [
      "Examine fiscal sustainability and growth together",
      "Connect macro policy to livelihoods",
    ],
    policyQuestions: [
      "What fiscal path protects stability and growth?",
      "How can development finance be governed?",
    ],
  },
  {
    slug: "session-three-kenya-global-order",
    title: "Session Three: Kenya in Africa and the Changing Global Order",
    description:
      "A discussion on foreign policy, diplomacy, regional integration, multilateralism and Kenya's international position.",
    format: "panel",
    themeSlug: "international-relations-diplomacy",
    objectives: [
      "Locate Kenya's interests in a fragmented international system",
      "Assess the state of regional integration",
    ],
    policyQuestions: [
      "What should Kenya's foreign policy priorities be?",
      "How can continental positions be advanced effectively?",
    ],
  },
  {
    slug: "session-four-governing-the-future",
    title: "Session Four: Governing the Future — AI, Technology and Digital Transformation",
    description:
      "An exploration of emerging technologies, AI governance, digital rights and public sector transformation.",
    format: "dialogue",
    themeSlug: "technology-ai-governance",
    objectives: [
      "Map the AI and data governance landscape",
      "Identify accountability gaps in digital service delivery",
    ],
    policyQuestions: [
      "What regulation fits the pace of technological change?",
      "Who is accountable for algorithmic decisions?",
    ],
  },
  {
    slug: "session-five-climate-social-futures",
    title: "Session Five: Climate, Social Development and Intergenerational Futures",
    description:
      "A conversation on sustainability, inclusion, human development and long-term national priorities.",
    format: "roundtable",
    themeSlug: "climate-environment-sustainable-development",
    objectives: [
      "Connect climate governance to social outcomes",
      "Examine intergenerational equity in fiscal choices",
    ],
    policyQuestions: [
      "How should climate finance be absorbed and accounted for?",
      "What does inclusive development require of social policy?",
    ],
  },
  {
    slug: "closing-from-dialogue-to-policy-action",
    title: "Closing plenary: From Dialogue to Policy Action",
    description:
      "A synthesis of key ideas, recommendations, unanswered questions and potential areas for continued institutional engagement.",
    format: "closing",
    themeSlug: undefined as string | undefined,
    objectives: [
      "Consolidate the dialogue record",
      "Agree follow-up questions and institutional next steps",
    ],
    policyQuestions: [
      "Which recommendations warrant immediate follow-up?",
      "Which questions require further research?",
    ],
  },
];

export const DEFAULT_PACKAGES = [
  {
    name: "Principal Partner",
    benefits: [
      "Lead recognition across event identity and stage",
      "Opening or closing platform role, subject to programme approval",
      "Institutional roundtable participation",
      "Full delegate allocation",
    ],
    speaking: true,
    exhibition: true,
    invitations: 10,
    order: 1,
  },
  {
    name: "Strategic Partner",
    benefits: [
      "Prominent recognition in programme and communications",
      "Panel participation subject to programme approval",
      "Institutional roundtable participation",
      "Delegate allocation",
    ],
    speaking: true,
    exhibition: true,
    invitations: 6,
    order: 2,
  },
  {
    name: "Knowledge Partner",
    benefits: [
      "Recognition as a knowledge contributor",
      "Co-branded background or discussion paper, subject to editorial approval",
      "Delegate allocation",
    ],
    speaking: false,
    exhibition: false,
    invitations: 4,
    order: 3,
  },
  {
    name: "Institutional Partner",
    benefits: [
      "Recognition across event materials",
      "Participation in thematic track design",
      "Delegate allocation",
    ],
    speaking: false,
    exhibition: false,
    invitations: 4,
    order: 4,
  },
  {
    name: "Supporting Partner",
    benefits: ["Recognition in the partner register", "Delegate allocation"],
    speaking: false,
    exhibition: false,
    invitations: 2,
    order: 5,
  },
];
