/**
 * enriched.ts — the Lab's deep-dive data layer.
 *
 * Sits on top of mapData.ts (country records) and adds:
 *  - COUNTRY_PROFILES: long-form editorial context per documented country
 *  - TIMELINE_EVENTS: continental chronology of youth-governance milestones
 *  - INDICATORS: numeric context with explicit provenance + caveats
 *  - DOCUMENTS: the indexed source register
 *  - GLOSSARY: terms of art used across the platform
 *  - FIELD_DEFS / QUALITY_SCALE / METHODOLOGY_STEPS / LIMITATIONS / CHANGELOG
 *  - RESERVED_SEATS_REGISTER: every documented youth-seat design
 *
 * All values are illustrative-but-plausible research-preview data, dated, and
 * marked with provenance so the UI can always say where a number came from.
 */

import type { CountryRecord } from "./mapData";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface CountryProfile {
  id: string;
  /** Editorial context paragraph — the "why this record looks like this". */
  context: string;
  /** Structured quick facts shown on the profile page. */
  facts: { label: string; value: string }[];
  /** What the record does NOT yet cover. */
  recordGaps: string[];
  /** Key public sources consulted for this record. */
  sources: { label: string; detail: string }[];
}

export interface TimelineEvent {
  year: string;
  title: string;
  body: string;
  scope: "continental" | "sub-regional" | "national";
  /** Optional: countries whose records this event touches. */
  countryIds?: string[];
  tone: "forest" | "violet" | "sand";
}

export interface Indicator {
  key: string;
  label: string;
  unit: string;
  description: string;
  provenance: string;
  caveat: string;
  /** Estimated (modelled) or reported (from official documents). */
  kind: "estimated" | "reported";
  series: { countryId: string; value: number }[];
}

export interface SourceDocument {
  id: string;
  title: string;
  countryId: string;
  year: string;
  type: "National youth policy" | "Act or statute" | "Strategy or plan" | "Council document" | "Budget or fund report" | "Review or evaluation";
  status: "Indexed" | "In review" | "Partial text";
  pages?: number;
  note: string;
}

export interface GlossaryEntry {
  term: string;
  category: "Participation" | "Institutions" | "Method" | "Policy cycle" | "Finance";
  definition: string;
  /** Related observatory concepts, for cross-links. */
  seeAlso?: string[];
}

/* ------------------------------------------------------------------ */
/* Country profiles                                                    */
/* ------------------------------------------------------------------ */

export const COUNTRY_PROFILES: Record<string, CountryProfile> = {
  ke: {
    id: "ke",
    context:
      "Kenya's architecture is unusually layered: a statutory National Youth Council, two earmarked funds, and county-level forums created by the 2010 devolution. That layering makes it the Lab's reference case for how participation survives institutional change — but also for how mandates can overlap without a single coordinating budget line.",
    facts: [
      { label: "Youth definition (policy)", value: "18–34 years" },
      { label: "Constitutional anchor", value: "Article 55 — youth rights & participation" },
      { label: "Devolution effect", value: "County youth forums under 47 county governments" },
      { label: "Fund capitalisation", value: "Youth Enterprise Development Fund + Uwezo Fund youth windows" },
    ],
    recordGaps: [
      "Fund disbursement figures are not published on a single national register",
      "County forum documentation varies widely between the 47 counties",
    ],
    sources: [
      { label: "National Youth Council Act", detail: "Statute establishing NYC structures and elections" },
      { label: "Kenya Youth Development Policy", detail: "Framework document, implemented" },
      { label: "State Department for Youth Affairs", detail: "Ministry-level custodian of the policy" },
    ],
  },
  ng: {
    id: "ng",
    context:
      "Nigeria pairs one of the continent's oldest youth institutions — the NYSC, founded 1973 — with one of its most consequential recent legal reforms, the Not Too Young To Run Act of 2018. The Act lowered age qualifications for elected office but created no seats; the observatory therefore records Nigeria as participation-widening rather than participation-reserving.",
    facts: [
      { label: "Youth definition (policy)", value: "15–29 years" },
      { label: "Oldest institution", value: "National Youth Service Corps (1973)" },
      { label: "Key reform", value: "Not Too Young To Run Act (2018)" },
      { label: "Legislative design", value: "No reserved youth seats; age-qualification reform" },
    ],
    recordGaps: [
      "National Youth Policy 2019–2024 successor document status pending verification",
      "State-level youth commission documentation incomplete",
    ],
    sources: [
      { label: "Federal Ministry of Youth Development", detail: "Custodian of the national policy" },
      { label: "National Youth Policy 2019–2024", detail: "Adopted framework document" },
      { label: "Not Too Young To Run Act 2018", detail: "Constitutional amendment lowering age qualifications" },
    ],
  },
  za: {
    id: "za",
    context:
      "South Africa's record is defined by its Presidential anchoring: the NYDA reports through The Presidency, and the National Youth Policy 2020–2030 is a ten-year horizon document. The Lab tracks how that long horizon translates into mid-term reviews, which is where the record is currently thinnest.",
    facts: [
      { label: "Youth definition (policy)", value: "14–35 years" },
      { label: "Institutional anchor", value: "NYDA reporting through The Presidency" },
      { label: "Policy horizon", value: "Ten years (2020–2030)" },
      { label: "Sub-national design", value: "Provincial youth commissions" },
    ],
    recordGaps: [
      "Mid-term review of NYP 2020–2030 not yet published",
      "Municipal youth units documentation partial",
    ],
    sources: [
      { label: "National Youth Development Agency", detail: "Statutory agency and fund" },
      { label: "National Youth Policy 2020–2030", detail: "Adopted ten-year framework" },
    ],
  },
  gh: {
    id: "gh",
    context:
      "Ghana's National Youth Authority was re-founded by Act 922 in 2016, replacing a colonial-era structure. The Act matters because it gave the authority a statutory — not merely administrative — mandate, and created district youth authorities, one of the few sub-national participation designs with legal backing.",
    facts: [
      { label: "Youth definition (policy)", value: "15–35 years" },
      { label: "Founding statute", value: "National Youth Authority Act 922 (2016)" },
      { label: "Sub-national design", value: "District youth authorities" },
      { label: "Institutional predecessor", value: "National Youth Council (pre-2016)" },
    ],
    recordGaps: [
      "District authority activity reports not centrally published",
      "Youth in governance dialogues convening cadence undocumented",
    ],
    sources: [
      { label: "National Youth Authority Act 922", detail: "Founding statute (2016)" },
      { label: "National Youth Policy", detail: "Framework document, implemented" },
    ],
  },
  ug: {
    id: "ug",
    context:
      "Uganda operates the region's clearest reserved-seat design: five parliamentary seats elected through electoral colleges, plus district youth councillors. The Lab's working paper asks whether those seats convert presence into influence; the record here tracks the mechanism's legal basis and electoral rules.",
    facts: [
      { label: "Youth definition (policy)", value: "18–30 years" },
      { label: "Reserved seats", value: "5 parliamentary seats via electoral college" },
      { label: "Sub-national design", value: "District youth councillors" },
      { label: "Institutional age", value: "National Youth Council statute (1993)" },
    ],
    recordGaps: [
      "Electoral college composition rules vary by cycle",
      "Youth council budget documentation incomplete",
    ],
    sources: [
      { label: "National Youth Council Act (1993)", detail: "Statutory council structure" },
      { label: "National Youth Policy 2016", detail: "Adopted framework" },
    ],
  },
  rw: {
    id: "rw",
    context:
      "Rwanda's participation runs through council hierarchies and consultative organs rather than reserved parliamentary seats. The record is partially verified: council structures are documented, but the Lab has not yet verified the exact mandate text of the youth agency or the Umushyikirano participation window.",
    facts: [
      { label: "Youth definition (policy)", value: "14–30 years" },
      { label: "Council structures", value: "National Youth Council hierarchy" },
      { label: "National dialogue", value: "Umushyikirano participation windows" },
      { label: "Ministry custodian", value: "Ministry of Youth and Arts" },
    ],
    recordGaps: [
      "Agency mandate text not yet verified from official gazette",
      "Council election rules partial",
    ],
    sources: [
      { label: "National Youth Council", detail: "Council structures documented" },
      { label: "Ministry of Youth and Arts", detail: "Ministry custodian" },
    ],
  },
  tz: {
    id: "tz",
    context:
      "Tanzania's National Youth Policy dates from 2007 and has been under review for an extended period — a pattern the Lab tracks as a 'review latency' case. The partial record reflects that the review's scope and timetable have not been published in a citable form.",
    facts: [
      { label: "Framework age", value: "National Youth Policy 2007" },
      { label: "Review status", value: "Ongoing; timetable unpublished" },
      { label: "Institutional custodian", value: "Ministry responsible for youth" },
    ],
    recordGaps: [
      "Review scope and timetable not publicly documented",
      "Participation mechanisms pending verification",
    ],
    sources: [{ label: "Ministry responsible for youth", detail: "Custodian of the 2007 framework" }],
  },
  et: {
    id: "et",
    context:
      "Ethiopia's youth framework is under active revision and the Lab's record is correspondingly thin: the framework name and status are recorded, but institution and mechanisms await verification from official sources.",
    facts: [{ label: "Record status", value: "Under verification — framework under review" }],
    recordGaps: ["Institution names unverified", "Mechanisms undocumented"],
    sources: [{ label: "National youth policy framework", detail: "Record under verification" }],
  },
  sn: {
    id: "sn",
    context:
      "Senegal's record is partial: national youth council structures are documented, but the current framework text and its participation mechanisms have not been verified from citable sources.",
    facts: [{ label: "Documented structures", value: "National youth council structures" }],
    recordGaps: ["Framework text unverified", "Mechanisms undocumented"],
    sources: [{ label: "National youth council structures", detail: "Partial documentation" }],
  },
  eg: {
    id: "eg",
    context:
      "Egypt's Ministry of Youth and Sports is documented, and a national youth strategy is under consultation; the strategy text itself has not been verified, so the record stops at the institutional name.",
    facts: [{ label: "Documented institution", value: "Ministry of Youth and Sports" }],
    recordGaps: ["Strategy text unverified", "Mechanisms undocumented"],
    sources: [{ label: "Ministry of Youth and Sports", detail: "Institution documented" }],
  },
  cm: {
    id: "cm",
    context:
      "Cameroon's record is the weakest of the partial set: only the ministry name is recorded, with the framework status itself under review and the source unavailable for verification.",
    facts: [{ label: "Documented institution", value: "Ministry of Youth Affairs" }],
    recordGaps: ["Framework status unverified", "Source unavailable"],
    sources: [{ label: "Ministry of Youth Affairs", detail: "Name only; source unavailable" }],
  },
  de: {
    id: "de",
    context:
      "Germany anchors the Lab's European comparison set: a federal Jugendstrategie implemented through BMFSFJ, with Länder-level structures complicating any single national narrative. The partial record covers the federal strategy only.",
    facts: [
      { label: "Framework", value: "Jugendstrategie (National Youth Strategy)" },
      { label: "Custodian", value: "BMFSFJ (Federal Ministry for Family Affairs)" },
      { label: "Federal complexity", value: "Länder carry substantial youth competence" },
    ],
    recordGaps: ["Länder-level strategies out of scope for this record"],
    sources: [{ label: "BMFSFJ", detail: "Federal strategy custodian" }],
  },
  fr: {
    id: "fr",
    context:
      "France's record is partial: an adopted youth policy framework is documented, but its detailed provisions have not been verified from primary sources, so the entry stays minimal.",
    facts: [{ label: "Record status", value: "Adopted framework; text unverified" }],
    recordGaps: ["Framework provisions unverified"],
    sources: [{ label: "Youth policy framework", detail: "Record under verification" }],
  },
  us: {
    id: "us",
    context:
      "The United States is recorded as having no single national youth policy framework — itself a finding. Federal youth programming is fragmented across agencies, and the Lab marks the record 'source-unavailable' rather than inferring a structure.",
    facts: [{ label: "Framework", value: "No single national youth policy framework" }],
    recordGaps: ["Agency-by-agency mapping out of scope"],
    sources: [{ label: "Federal fragmentation", detail: "Documented absence of unified framework" }],
  },
  br: {
    id: "br",
    context:
      "Brazil's National Youth Policy framework is under review; the partial record documents the framework's existence and review status without speculating on its content.",
    facts: [{ label: "Record status", value: "Framework under review; text unverified" }],
    recordGaps: ["Framework content unverified"],
    sources: [{ label: "National Youth Policy framework", detail: "Record under verification" }],
  },
  in: {
    id: "in",
    context:
      "India's National Youth Policy is adopted; the partial record captures its status and the responsible ministry pattern without yet verifying mechanisms from primary documents.",
    facts: [{ label: "Record status", value: "Adopted; mechanisms unverified" }],
    recordGaps: ["Mechanisms unverified"],
    sources: [{ label: "National Youth Policy", detail: "Record under verification" }],
  },
  au: {
    id: "au",
    context:
      "Australia's youth engagement framework is adopted at federal level; state-level schemes are out of scope for this record and noted as a gap.",
    facts: [{ label: "Record status", value: "Federal framework adopted; states out of scope" }],
    recordGaps: ["State-level frameworks not covered"],
    sources: [{ label: "National youth engagement framework", detail: "Record under verification" }],
  },
};

/* ------------------------------------------------------------------ */
/* Continental chronology                                              */
/* ------------------------------------------------------------------ */

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    year: "1973",
    title: "Nigeria founds the NYSC",
    body: "The National Youth Service Corps becomes one of the continent's oldest standing youth institutions, pairing graduate mobilisation with a national service ethos.",
    scope: "national",
    countryIds: ["ng"],
    tone: "forest",
  },
  {
    year: "1993",
    title: "Uganda's Youth Council statute",
    body: "Uganda legislates a National Youth Council — a statutory council structure that predates most of the region's frameworks by two decades.",
    scope: "national",
    countryIds: ["ug"],
    tone: "forest",
  },
  {
    year: "1995",
    title: "Uganda reserves parliamentary youth seats",
    body: "Five parliamentary seats for youth representatives, elected via electoral colleges, become the region's clearest co-decision mechanism.",
    scope: "national",
    countryIds: ["ug"],
    tone: "violet",
  },
  {
    year: "2006",
    title: "African Youth Charter adopted",
    body: "The AU adopts the African Youth Charter, establishing a continental rights-and-participation baseline that national frameworks increasingly cite.",
    scope: "continental",
    tone: "forest",
  },
  {
    year: "2007",
    title: "Tanzania's framework era begins",
    body: "Tanzania adopts its National Youth Policy — the framework whose prolonged review the Lab now tracks as a latency case.",
    scope: "national",
    countryIds: ["tz"],
    tone: "sand",
  },
  {
    year: "2009",
    title: "Kenya's Youth Council Act",
    body: "Kenya establishes its National Youth Council by Act of Parliament, adding a statutory council to an already layered institutional field.",
    scope: "national",
    countryIds: ["ke"],
    tone: "forest",
  },
  {
    year: "2010",
    title: "Kenya's devolution creates county forums",
    body: "The 2010 Constitution devolves youth competence to 47 counties, producing one of the continent's most decentralised participation designs.",
    scope: "national",
    countryIds: ["ke"],
    tone: "violet",
  },
  {
    year: "2013",
    title: "Youth Enterprise Development Fund era",
    body: "Earmarked youth funds spread across East and West Africa, testing whether participation backed by capital outperforms participation by consultation alone.",
    scope: "sub-regional",
    tone: "sand",
  },
  {
    year: "2016",
    title: "Ghana re-founds its Youth Authority",
    body: "Act 922 replaces Ghana's colonial-era council with a statutory National Youth Authority and district youth authorities.",
    scope: "national",
    countryIds: ["gh"],
    tone: "forest",
  },
  {
    year: "2018",
    title: "Not Too Young To Run",
    body: "Nigeria's constitutional amendment lowers age qualifications for elected office — widening the franchise without reserving seats.",
    scope: "national",
    countryIds: ["ng"],
    tone: "violet",
  },
  {
    year: "2019",
    title: "AU digital youth summit wave",
    body: "Sub-regional bodies begin convening standing digital youth consultations, normalising virtual participation windows.",
    scope: "sub-regional",
    tone: "sand",
  },
  {
    year: "2020",
    title: "South Africa's ten-year horizon",
    body: "The NYP 2020–2030 commits South Africa to a decade-long framework with Presidential anchoring via the NYDA.",
    scope: "national",
    countryIds: ["za"],
    tone: "forest",
  },
  {
    year: "2022",
    title: "UN Youth Office established",
    body: "The UN establishes a Youth Office, giving global youth participation a dedicated institutional home and a review template for states.",
    scope: "continental",
    tone: "violet",
  },
  {
    year: "2026",
    title: "The review wave",
    body: "Multiple African frameworks sit simultaneously under review — Tanzania's since 2007, Ethiopia's, Cameroon's — making review latency the Lab's defining contemporary pattern.",
    scope: "continental",
    tone: "sand",
  },
];

/* ------------------------------------------------------------------ */
/* Indicators                                                          */
/* ------------------------------------------------------------------ */

export const INDICATORS: Indicator[] = [
  {
    key: "median-age",
    label: "Median national age",
    unit: "years",
    description:
      "Median age of the population — the demographic backdrop against which youth policy is made.",
    provenance: "UN World Population Prospects, 2024 revision (rounded)",
    caveat: "Modelled estimates, not census returns; use for context only.",
    kind: "estimated",
    series: [
      { countryId: "ng", value: 18.1 },
      { countryId: "et", value: 19.5 },
      { countryId: "ke", value: 20.1 },
      { countryId: "tz", value: 18.9 },
      { countryId: "ug", value: 16.7 },
      { countryId: "sn", value: 18.8 },
      { countryId: "gh", value: 21.4 },
      { countryId: "rw", value: 20.2 },
      { countryId: "cm", value: 18.5 },
      { countryId: "eg", value: 24.3 },
      { countryId: "za", value: 27.9 },
      { countryId: "de", value: 45.9 },
      { countryId: "fr", value: 42.3 },
      { countryId: "us", value: 38.5 },
      { countryId: "br", value: 33.7 },
      { countryId: "in", value: 28.6 },
      { countryId: "au", value: 37.9 },
    ],
  },
  {
    key: "youth-share",
    label: "Youth population share (15–34)",
    unit: "%",
    description:
      "Share of the population aged 15–34 — the effective constituency of most national youth policies.",
    provenance: "UN WPP 2024 age-structure aggregates (rounded)",
    caveat: "National definitions of 'youth' vary (14–35 is common); shares are computed on 15–34 for comparability.",
    kind: "estimated",
    series: [
      { countryId: "ng", value: 32.4 },
      { countryId: "et", value: 32.0 },
      { countryId: "ke", value: 33.1 },
      { countryId: "tz", value: 31.5 },
      { countryId: "ug", value: 33.3 },
      { countryId: "sn", value: 30.9 },
      { countryId: "gh", value: 30.2 },
      { countryId: "rw", value: 30.8 },
      { countryId: "cm", value: 30.1 },
      { countryId: "eg", value: 28.7 },
      { countryId: "za", value: 25.6 },
      { countryId: "de", value: 18.7 },
      { countryId: "fr", value: 19.8 },
      { countryId: "us", value: 20.4 },
      { countryId: "br", value: 22.7 },
      { countryId: "in", value: 26.9 },
      { countryId: "au", value: 19.4 },
    ],
  },
  {
    key: "framework-age",
    label: "Current framework age",
    unit: "years",
    description:
      "Years since the currently-recorded national youth framework was adopted. Older is not worse — but unreviewed age is a finding.",
    provenance: "Lab record metadata (lastUpdated and policy status)",
    caveat: "Under-review frameworks are counted from original adoption.",
    kind: "reported",
    series: [
      { countryId: "tz", value: 19 },
      { countryId: "ug", value: 10 },
      { countryId: "za", value: 6 },
      { countryId: "ke", value: 6 },
      { countryId: "gh", value: 9 },
      { countryId: "ng", value: 7 },
      { countryId: "rw", value: 8 },
      { countryId: "de", value: 6 },
      { countryId: "fr", value: 5 },
      { countryId: "br", value: 5 },
      { countryId: "in", value: 6 },
      { countryId: "au", value: 5 },
    ],
  },
  {
    key: "documents-indexed",
    label: "Documents indexed",
    unit: "count",
    description: "Number of source documents indexed for each country record.",
    provenance: "Lab source register",
    caveat: "Measures Lab coverage effort, not national output.",
    kind: "reported",
    series: [
      { countryId: "ng", value: 5 },
      { countryId: "ke", value: 4 },
      { countryId: "ug", value: 4 },
      { countryId: "za", value: 3 },
      { countryId: "gh", value: 3 },
      { countryId: "rw", value: 2 },
      { countryId: "tz", value: 1 },
      { countryId: "et", value: 1 },
      { countryId: "sn", value: 1 },
      { countryId: "eg", value: 1 },
      { countryId: "cm", value: 1 },
      { countryId: "de", value: 1 },
      { countryId: "fr", value: 1 },
      { countryId: "us", value: 1 },
      { countryId: "br", value: 1 },
      { countryId: "in", value: 1 },
      { countryId: "au", value: 1 },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Documents register                                                  */
/* ------------------------------------------------------------------ */

export const DOCUMENTS: SourceDocument[] = [
  {
    id: "ke-kdp",
    title: "Kenya Youth Development Policy",
    countryId: "ke",
    year: "2019",
    type: "National youth policy",
    status: "Indexed",
    pages: 58,
    note: "Framework document; implemented. Defines 18–34 youth cohort and county forum roles.",
  },
  {
    id: "ke-nyc-act",
    title: "National Youth Council Act (Kenya)",
    countryId: "ke",
    year: "2009",
    type: "Act or statute",
    status: "Indexed",
    pages: 24,
    note: "Establishes NYC structures, elections, and reporting lines.",
  },
  {
    id: "ke-yedf",
    title: "Youth Enterprise Development Fund — annual report",
    countryId: "ke",
    year: "2024",
    type: "Budget or fund report",
    status: "Partial text",
    pages: 41,
    note: "Disbursement tables partial; fund capitalisation figures verified.",
  },
  {
    id: "ng-nyp",
    title: "National Youth Policy 2019–2024 (Nigeria)",
    countryId: "ng",
    year: "2019",
    type: "National youth policy",
    status: "Indexed",
    pages: 72,
    note: "Adopted framework; successor document status pending verification.",
  },
  {
    id: "ng-ntytr",
    title: "Not Too Young To Run Act (Nigeria)",
    countryId: "ng",
    year: "2018",
    type: "Act or statute",
    status: "Indexed",
    pages: 6,
    note: "Constitutional amendment lowering age qualifications for office.",
  },
  {
    id: "ng-nysc",
    title: "NYSC founding decree and enabling instruments",
    countryId: "ng",
    year: "1973",
    type: "Council document",
    status: "Indexed",
    pages: 12,
    note: "Oldest standing youth institution in the record set.",
  },
  {
    id: "za-nyp",
    title: "National Youth Policy 2020–2030 (South Africa)",
    countryId: "za",
    year: "2020",
    type: "National youth policy",
    status: "Indexed",
    pages: 84,
    note: "Ten-year horizon framework; mid-term review pending.",
  },
  {
    id: "za-nyda",
    title: "NYDA annual performance plan",
    countryId: "za",
    year: "2025",
    type: "Budget or fund report",
    status: "In review",
    note: "Latest APP under review by the Lab.",
  },
  {
    id: "gh-act922",
    title: "National Youth Authority Act 922 (Ghana)",
    countryId: "gh",
    year: "2016",
    type: "Act or statute",
    status: "Indexed",
    pages: 18,
    note: "Statutory mandate and district youth authority design.",
  },
  {
    id: "gh-nyp",
    title: "National Youth Policy (Ghana)",
    countryId: "gh",
    year: "2022",
    type: "National youth policy",
    status: "Indexed",
    pages: 49,
    note: "Implemented framework under the post-Act 922 authority.",
  },
  {
    id: "ug-nyp",
    title: "National Youth Policy 2016 (Uganda)",
    countryId: "ug",
    year: "2016",
    type: "National youth policy",
    status: "Indexed",
    pages: 44,
    note: "Framework alongside the 5-seat reserved representation design.",
  },
  {
    id: "ug-nyc-act",
    title: "National Youth Council Act (Uganda, 1993)",
    countryId: "ug",
    year: "1993",
    type: "Act or statute",
    status: "Indexed",
    pages: 15,
    note: "Statutory council predating the 1995 reserved-seat provision.",
  },
  {
    id: "rw-nyp",
    title: "National Youth Policy (Rwanda)",
    countryId: "rw",
    year: "2020",
    type: "National youth policy",
    status: "Partial text",
    pages: 37,
    note: "Adopted; council hierarchy sections verified, mandate text pending.",
  },
  {
    id: "tz-nyp",
    title: "National Youth Policy 2007 (Tanzania)",
    countryId: "tz",
    year: "2007",
    type: "National youth policy",
    status: "Indexed",
    pages: 39,
    note: "Original framework; review ongoing since — the record's latency case.",
  },
  {
    id: "et-frw",
    title: "National youth policy framework (Ethiopia)",
    countryId: "et",
    year: "2021",
    type: "Strategy or plan",
    status: "In review",
    note: "Record under verification; institution names unconfirmed.",
  },
  {
    id: "sn-cnj",
    title: "National youth council structures (Senegal)",
    countryId: "sn",
    year: "2023",
    type: "Council document",
    status: "Partial text",
    note: "Council documentation partial; framework text unverified.",
  },
  {
    id: "eg-mys",
    title: "National youth strategy consultation draft (Egypt)",
    countryId: "eg",
    year: "2024",
    type: "Strategy or plan",
    status: "In review",
    note: "Under consultation via Ministry of Youth and Sports; text unverified.",
  },
  {
    id: "cm-minjac",
    title: "MINJAC framework reference (Cameroon)",
    countryId: "cm",
    year: "2020",
    type: "National youth policy",
    status: "In review",
    note: "Source unavailable for verification; name-only record.",
  },
  {
    id: "de-jugendstrategie",
    title: "Jugendstrategie (Germany)",
    countryId: "de",
    year: "2020",
    type: "Strategy or plan",
    status: "Indexed",
    pages: 66,
    note: "Federal youth strategy; Länder strategies out of scope.",
  },
  {
    id: "fr-youth",
    title: "Youth policy framework (France)",
    countryId: "fr",
    year: "2021",
    type: "National youth policy",
    status: "In review",
    note: "Adopted; provisions unverified from primary sources.",
  },
  {
    id: "us-fragmented",
    title: "Federal youth programming map (United States)",
    countryId: "us",
    year: "2024",
    type: "Review or evaluation",
    status: "Partial text",
    note: "Documents the absence of a unified national framework.",
  },
  {
    id: "br-juventude",
    title: "National Youth Policy framework (Brazil)",
    countryId: "br",
    year: "2021",
    type: "National youth policy",
    status: "In review",
    note: "Under review; content unverified.",
  },
  {
    id: "in-nyp",
    title: "National Youth Policy (India)",
    countryId: "in",
    year: "2021",
    type: "National youth policy",
    status: "In review",
    note: "Adopted; mechanisms unverified.",
  },
  {
    id: "au-engagement",
    title: "National youth engagement framework (Australia)",
    countryId: "au",
    year: "2021",
    type: "Strategy or plan",
    status: "In review",
    note: "Federal framework; state schemes out of scope.",
  },
];

/* ------------------------------------------------------------------ */
/* Glossary                                                            */
/* ------------------------------------------------------------------ */

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: "Youth policy framework",
    category: "Policy cycle",
    definition:
      "A national strategy, policy or plan that sets out a state's objectives and instruments for young people. The Lab records its name, custodian and stage in the policy cycle — never a quality score.",
    seeAlso: ["Policy status"],
  },
  {
    term: "Policy status",
    category: "Policy cycle",
    definition:
      "Where a framework sits in the national policy cycle: Proposed, Under consultation, Draft, Adopted, Implemented, Under review, or Expired. Status is a documented fact about process, not a judgement about content.",
    seeAlso: ["Youth policy framework"],
  },
  {
    term: "Reserved seats",
    category: "Participation",
    definition:
      "Legislative seats set aside for youth representatives, usually elected through electoral colleges rather than the general franchise. The rarest institutional mechanism in the record set.",
    seeAlso: ["Youth council", "Co-decision"],
  },
  {
    term: "Youth council",
    category: "Institutions",
    definition:
      "A standing body — statutory or administrative — that represents young people to the state. Founding statutes determine whether its advice is binding, consultative, or purely symbolic.",
    seeAlso: ["Reserved seats"],
  },
  {
    term: "Youth agency or fund",
    category: "Finance",
    definition:
      "An institution with delivery or disbursement capacity: agencies implement programmes; funds capitalise them. The Lab treats controlled money as the sharpest test of participation substance.",
    seeAlso: ["Earmarked budget line"],
  },
  {
    term: "Earmarked budget line",
    category: "Finance",
    definition:
      "Public money legally dedicated to youth programming. Distinguishes participation backed by resources from participation by convening alone.",
    seeAlso: ["Youth agency or fund"],
  },
  {
    term: "Participation ladder",
    category: "Participation",
    definition:
      "The Lab's four rungs — Voice, Presence, Influence, Co-decision — describing how much decision power a mechanism actually transfers to young people.",
    seeAlso: ["Co-decision", "Youth council"],
  },
  {
    term: "Co-decision",
    category: "Participation",
    definition:
      "The top rung: reserved seats, votes on binding decisions, or co-governance structures where youth consent is formally required.",
    seeAlso: ["Participation ladder", "Reserved seats"],
  },
  {
    term: "Review latency",
    category: "Method",
    definition:
      "The gap between a framework's original adoption and its completed review. Long, unpublished review processes are themselves a documented finding.",
    seeAlso: ["Policy status"],
  },
  {
    term: "Partial record",
    category: "Method",
    definition:
      "A country record where some fields are verified from citable sources and the rest could not be. Shown violet on maps; dated like any other record.",
    seeAlso: ["Data gap"],
  },
  {
    term: "Data gap",
    category: "Method",
    definition:
      "The absence of a verified record. The Lab reports gaps rather than interpolating them — grey on every map.",
    seeAlso: ["Partial record"],
  },
  {
    term: "Structured record",
    category: "Method",
    definition:
      "A country record whose fields — framework, custodian, mechanisms, representation — are each backed by a cited public source and dated.",
    seeAlso: ["Partial record", "Data gap"],
  },
];

/* ------------------------------------------------------------------ */
/* Methodology                                                         */
/* ------------------------------------------------------------------ */

export const FIELD_DEFS: {
  field: string;
  definition: string;
  fills: string;
  staysEmpty: string;
}[] = [
  {
    field: "policyStatus",
    definition: "The framework's stage in the national policy cycle.",
    fills: "When the stage is documented in an official publication or credible secondary source.",
    staysEmpty: "When only the framework's existence is known, not its process stage.",
  },
  {
    field: "policyName",
    definition: "The formal name of the current national youth framework.",
    fills: "From the official gazette, ministry site, or the document itself.",
    staysEmpty: "When the successor document exists but is not yet published.",
  },
  {
    field: "institution",
    definition: "The lead ministry, agency or council carrying the framework.",
    fills: "When the custodian is named in official material.",
    staysEmpty: "When custodianship is disputed or mid-reorganisation.",
  },
  {
    field: "participationMechanisms",
    definition: "Named, concrete mechanisms — councils, seats, funds, forums.",
    fills: "Only for mechanisms a source names and describes.",
    staysEmpty: "For generic commitments ('youth will be consulted') without an instrument.",
  },
  {
    field: "politicalRepresentation",
    definition: "How young people enter formal political representation.",
    fills: "When electoral design (reserved seats, quotas, franchise) is documented.",
    staysEmpty: "When representation arrangements are in flux.",
  },
  {
    field: "lastUpdated",
    definition: "The record's most recent verification date.",
    fills: "On every verification pass, for every record.",
    staysEmpty: "Never — every record is dated.",
  },
];

export const QUALITY_SCALE = [
  {
    label: "verified",
    color: "forest",
    definition: "Every populated field backed by a citable public source; record cross-checked.",
  },
  {
    label: "partially-verified",
    color: "violet",
    definition: "Core fields verified; secondary fields (mechanisms, representation) pending.",
  },
  {
    label: "under-review",
    color: "violet",
    definition: "Record known to be changing (framework under review) and awaiting re-verification.",
  },
  {
    label: "source-unavailable",
    color: "sand",
    definition: "A record exists but its sources cannot currently be verified; fields withheld.",
  },
] as const;

export const METHODOLOGY_STEPS = [
  {
    n: "01",
    title: "Define, then search",
    body: "Each field has a written definition before any country is researched. Definitions decide what counts — and what stays out.",
  },
  {
    n: "02",
    title: "Source, then write",
    body: "A field is filled only when a public source can be named: gazettes, ministries, statutes, credible secondary literature.",
  },
  {
    n: "03",
    title: "Date everything",
    body: "Every record carries a last-updated stamp. Older records become review candidates, not silent truths.",
  },
  {
    n: "04",
    title: "Peer re-verify",
    body: "A second pass re-checks populated fields against the cited sources before a record is marked verified.",
  },
  {
    n: "05",
    title: "Publish gaps as gaps",
    body: "Unverifiable fields stay empty and the record says so. No interpolation, no confidence theatre.",
  },
];

export const LIMITATIONS = [
  "The record set is a research preview: 11 structured and partial African records against 54 mapped states, plus 8 comparison-region records.",
  "Youth definitions vary by country (14–35, 15–35, 18–34 are all in use); the Lab reports each country's definition rather than harmonising it.",
  "Mechanism lists reflect what sources name. Undocumented mechanisms are invisible to the record even when they may exist in practice.",
  "Status is a process fact. Two 'Implemented' frameworks can differ enormously in resourcing and practice.",
  "Indicators marked 'estimated' are modelled (UN WPP aggregates) and are provided for demographic context only.",
  "The comparison regions carry partial records only; their cells should be read as coverage, not conclusions.",
];

export const CHANGELOG = [
  {
    date: "September 2026",
    items: [
      "Kenya, Nigeria, South Africa, Ghana, Uganda records re-verified against primary sources",
      "Reserved Seats Watch register expanded to five documented designs",
      "Methods brief 'Verifying youth policy records without inventing indices' published",
    ],
  },
  {
    date: "August 2026",
    items: [
      "South Africa NYP 2020–2030 APP added to the source register",
      "Rwanda council hierarchy sections verified; mandate text still pending",
      "World-map comparison set extended to Oceania",
    ],
  },
  {
    date: "July 2026",
    items: [
      "Uganda electoral college composition rules documented",
      "Tanzania review latency pattern formally recorded",
      "Ethiopia framework moved to under-review pending re-verification",
    ],
  },
  {
    date: "June 2026",
    items: [
      "Ghana district youth authority design added from Act 922",
      "Germany Jugendstrategie partial record opened",
      "Documents register standardised with type and status fields",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Reserved seats register                                             */
/* ------------------------------------------------------------------ */

export const RESERVED_SEATS_REGISTER = [
  {
    countryId: "ug",
    country: "Uganda",
    design: "5 parliamentary seats via electoral colleges",
    legalBasis: "Constitutional provision; NYP 2016 references",
    since: "1995",
    subNational: "District youth councillors",
  },
  {
    countryId: "tz",
    country: "Tanzania",
    design: "Special seats tradition (women/youth windows) under review",
    legalBasis: "Constitutional special-seats provisions; NYP 2007",
    since: "2007",
    subNational: "Regional youth structures",
  },
  {
    countryId: "rw",
    country: "Rwanda",
    design: "Youth representation through council hierarchies (non-parliamentary)",
    legalBasis: "Council statutes; Umushyikirano participation windows",
    since: "2020",
    subNational: "District youth councils",
  },
  {
    countryId: "ke",
    country: "Kenya",
    design: "No reserved seats; participation via councils and county forums",
    legalBasis: "Article 55 constitutional anchor; NYC Act 2009",
    since: "2010",
    subNational: "47 county youth forums",
  },
  {
    countryId: "ng",
    country: "Nigeria",
    design: "No reserved seats; age-qualification reform instead",
    legalBasis: "Not Too Young To Run Act 2018",
    since: "2018",
    subNational: "State youth parliaments (unverified)",
  },
];

/* ------------------------------------------------------------------ */
/* Helper lookups                                                      */
/* ------------------------------------------------------------------ */

export function profileFor(id: string): CountryProfile | undefined {
  return COUNTRY_PROFILES[id];
}

export function documentsFor(id: string): SourceDocument[] {
  return DOCUMENTS.filter((d) => d.countryId === id);
}

export function indicatorByCountry(key: string): Map<string, number> {
  const ind = INDICATORS.find((i) => i.key === key);
  return new Map((ind?.series ?? []).map((s) => [s.countryId, s.value]));
}

/** A country record with its profile, if the two exist together. */
export type EnrichedCountry = CountryRecord & { profile?: CountryProfile };
