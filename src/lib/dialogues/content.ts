/**
 * Editorial content for Kenya Policy Dialogues.
 *
 * These are the public defaults. Nothing here announces a confirmed date,
 * venue, speaker, partner or outcome — unknown facts stay labelled as
 * unconfirmed. Live records in the database take precedence wherever an
 * administrator has published them.
 */

export const EVENT = {
  name: "Kenya Policy Dialogues",
  edition: "2027",
  editionLabel: "Inaugural edition",
  title: "Kenya Policy Dialogues 2027",
  theme: "The State of Policy, Governance and Development in Kenya",
  tagline: "Conversations That Shape Policy. Ideas That Influence Change.",
  positioning:
    "A national platform for policy dialogue, institutional reflection and evidence-informed action.",
  organiser: "Kenya Policy & Governance Lab",
  organiserShort: "KPGL",
  city: "Nairobi",
  country: "Kenya",
  dateLabel: "To be confirmed",
  venueLabel: "Venue to be confirmed",
  registrationLabel: "Registering interest",
  summary:
    "An independent platform bringing together policymakers, researchers, institutions and citizens to examine the ideas, policies and decisions shaping Kenya's future.",
  format:
    "A multidisciplinary policy convening: keynote conversations, moderated panels, expert roundtables and audience engagement.",
};

export const NAV = [
  { to: "/dialogues", label: "Home", end: true },
  { to: "/dialogues/about", label: "About" },
  { to: "/dialogues/programme", label: "Programme" },
  { to: "/dialogues/speakers", label: "Speakers" },
  { to: "/dialogues/themes", label: "Themes" },
  { to: "/dialogues/participants", label: "Participants" },
  { to: "/dialogues/partnerships", label: "Partnerships" },
  { to: "/dialogues/resources", label: "Resources" },
  { to: "/dialogues/news", label: "News & Insights" },
  { to: "/dialogues/contact", label: "Contact" },
];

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
      "How can education policy respond to labour market change?",
      "What does intergenerational equity require of fiscal policy?",
      "How can youth participation move from symbolism to influence?",
    ],
  },
];

export const PROPOSED_SESSIONS = [
  {
    slug: "opening-state-of-policy-and-governance",
    title: "The State of Policy and Governance in Kenya",
    kind: "Opening session",
    format: "opening",
    description:
      "An introduction to the national policy landscape, institutional performance and the case for evidence-informed public decision-making.",
    themeSlug: undefined as string | undefined,
  },
  {
    slug: "session-one-governance-accountability",
    title: "Governance, Democracy and Institutional Accountability",
    kind: "Session one",
    format: "panel",
    description:
      "An examination of institutions, constitutional governance, democratic accountability and public trust.",
    themeSlug: "governance-democracy-accountability",
  },
  {
    slug: "session-two-economic-future",
    title: "Kenya's Economic Future and Development Choices",
    kind: "Session two",
    format: "plenary",
    description:
      "A conversation on economic policy, public finance, employment, development financing and sustainable economic transformation.",
    themeSlug: "economic-policy-public-finance",
  },
  {
    slug: "session-three-kenya-global-order",
    title: "Kenya in Africa and the Changing Global Order",
    kind: "Session three",
    format: "panel",
    description:
      "A discussion on foreign policy, diplomacy, regional integration, multilateralism and Kenya's international position.",
    themeSlug: "international-relations-diplomacy",
  },
  {
    slug: "session-four-governing-the-future",
    title: "Governing the Future: AI, Technology and Digital Transformation",
    kind: "Session four",
    format: "dialogue",
    description:
      "An exploration of emerging technologies, AI governance, digital rights and public sector transformation.",
    themeSlug: "technology-ai-governance",
  },
  {
    slug: "session-five-climate-social-futures",
    title: "Climate, Social Development and Intergenerational Futures",
    kind: "Session five",
    format: "roundtable",
    description:
      "A conversation on sustainability, inclusion, human development and long-term national priorities.",
    themeSlug: "climate-environment-sustainable-development",
  },
  {
    slug: "closing-from-dialogue-to-policy-action",
    title: "From Dialogue to Policy Action",
    kind: "Closing plenary",
    format: "closing",
    description:
      "A synthesis of key ideas, recommendations, unanswered questions and potential areas for continued institutional engagement.",
    themeSlug: undefined as string | undefined,
  },
];

export const PARTICIPANT_GROUPS = [
  { title: "Policymakers and public officials", body: "Officials working on policy design, coordination and delivery in national and county government." },
  { title: "Government institutions", body: "Commissions, authorities, regulators and agencies with a policy or oversight mandate." },
  { title: "Researchers and academics", body: "Scholars producing evidence on governance, economics, law, technology and development." },
  { title: "Think tanks and policy institutes", body: "Institutions that translate research into policy options and public argument." },
  { title: "Development partners", body: "Multilateral and bilateral institutions supporting national development priorities." },
  { title: "Diplomats and international organisations", body: "Representatives engaged with regional and multilateral policy processes." },
  { title: "Civil society", body: "Organisations working on rights, accountability, participation and service delivery." },
  { title: "Private-sector leaders", body: "Businesses and industry bodies with a stake in policy predictability and investment." },
  { title: "Journalists and media professionals", body: "Reporters and editors who shape public understanding of policy choices." },
  { title: "Young professionals and emerging policy leaders", body: "Early-career practitioners building policy, research and institutional expertise." },
  { title: "Students and emerging researchers", body: "Graduate and undergraduate students working on public policy questions." },
];

export const PRINCIPLES = [
  { title: "Evidence-informed discussion", body: "Arguments are tested against research, data and documented institutional experience." },
  { title: "Institutional independence", body: "The platform is convenor, not advocate. No partisan or commercial position shapes the record." },
  { title: "Constructive engagement", body: "Critique is directed at problems and institutions, not at persons." },
  { title: "Respectful disagreement", body: "Disagreement is treated as a resource, not a breach of protocol." },
  { title: "Inclusivity", body: "Deliberate participation across sectors, generations, regions and disciplines." },
  { title: "Interdisciplinary thinking", body: "Policy questions cross sectors; the programme does too." },
  { title: "Transparency", body: "Programme, methodology, contributors and outputs are published and attributable." },
  { title: "Practical recommendations", body: "Each track works toward actionable options, not only diagnosis." },
  { title: "Accountability", body: "The dialogue publishes what it concluded, what it could not resolve, and what follows." },
];

export const OUTCOMES = [
  { title: "Documented policy priorities", body: "A structured record of the questions, arguments and priorities raised across the six tracks." },
  { title: "Dialogue outcomes report", body: "A published account of what was discussed, where participants agreed and where they did not." },
  { title: "Research and policy recommendations", body: "Practical options for institutions, framed with the evidence behind them." },
  { title: "Institutional collaboration opportunities", body: "Documented areas where institutions, researchers and practitioners can work together." },
  { title: "New research questions", body: "A follow-up research agenda identifying where evidence is thin or contested." },
  { title: "Accessible discussion resources", body: "Background papers, session summaries and recordings published in the knowledge centre." },
  { title: "Follow-up engagement", body: "Continued conversations convened after the inaugural edition." },
];

export const PARTICIPANT_CATEGORIES = [
  "General participant",
  "Policymaker or public official",
  "Academic or researcher",
  "Development partner",
  "Civil society representative",
  "Private-sector representative",
  "Media",
  "Student or young professional",
  "Institutional partner",
  "Speaker or invited guest",
];

export const MEDIA_CATEGORIES = [
  "Print",
  "Broadcast",
  "Digital",
  "Wire service",
  "Freelance",
  "Student media",
];

export const PARTNER_CATEGORIES = [
  "Strategic partner",
  "Institutional partner",
  "Knowledge partner",
  "Research partner",
  "Programme partner",
  "Event sponsor",
  "Media partner",
  "Supporting partner",
];

export const PARTNERSHIP_INTERESTS = [
  "Institutional partnership",
  "Research collaboration",
  "Programme design",
  "Knowledge contribution",
  "Event sponsorship",
  "Media partnership",
  "In-kind support",
  "Participation",
];

export const RESOURCE_CATEGORIES = [
  "Event programme",
  "Discussion paper",
  "Background paper",
  "Research report",
  "Policy brief",
  "Keynote speech",
  "Session summary",
  "Dialogue outcomes",
  "Post-event report",
  "Presentation",
  "Video recording",
  "Audio recording",
  "Press material",
];

export const ARTICLE_CATEGORIES = [
  "Event announcements",
  "Speaker announcements",
  "Programme updates",
  "Policy perspectives",
  "Research insights",
  "Institutional updates",
  "Partner features",
  "Event highlights",
];

export const ENQUIRY_TYPES = [
  "General enquiries",
  "Registration support",
  "Speaker enquiries",
  "Partnership enquiries",
  "Sponsorship enquiries",
  "Media enquiries",
  "Programme enquiries",
  "Institutional collaboration",
];

export const VENUE_STATUS = {
  date: "To be confirmed",
  venue: "Venue to be confirmed",
  note: "Confirmed details will be published here once approved.",
};

export const PROGRAMME_FORMATS: Record<string, string> = {
  opening: "Opening ceremony",
  keynote: "Keynote address",
  plenary: "Plenary discussion",
  panel: "Moderated panel",
  roundtable: "Expert roundtable",
  dialogue: "Policy dialogue",
  research: "Research presentation",
  closing: "Closing plenary",
  networking: "Networking",
};

export const SPEAKER_CATEGORIES = [
  "Keynote speaker",
  "Panellist",
  "Moderator",
  "Researcher",
  "Discussant",
  "Institutional representative",
  "Special guest",
];
