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
      "Kenya's architecture is unusually layered: a statutory National Youth Council, county-level forums created by the 2010 devolution, and a fund landscape now consolidating — YEDF, Uwezo and Women Enterprise Funds merged into Biashara Kenya (2024), with the NYOTA project disbursing KSh 3bn to youth enterprises by mid-2026. That layering makes it the Lab's reference case for how participation survives institutional change.",
    facts: [
      { label: "Youth definition (policy)", value: "18–34 years" },
      { label: "Constitutional anchor", value: "Article 55 — youth rights & participation" },
      { label: "Fund consolidation", value: "Biashara Kenya merger (2024); NYOTA KSh 3bn disbursed" },
      { label: "Devolution effect", value: "County youth forums under 47 county governments" },
    ],
    recordGaps: [
      "Fund disbursement figures split across legacy and merged registers",
      "County forum documentation varies widely between the 47 counties",
    ],
    sources: [
      { label: "Kenya Youth Development Policy 2019", detail: "Sessional Paper; implemented framework" },
      { label: "National Youth Council Act", detail: "Statute establishing NYC structures and elections" },
      { label: "State Department & NYOTA reporting", detail: "Consolidation and disbursement record (2024–2026)" },
    ],
  },
  ng: {
    id: "ng",
    context:
      "Nigeria pairs one of the continent's oldest youth institutions — the NYSC, founded 1973 — with a policy cycle currently in latency: the 2019–2024 NYP expired and its successor has been under review since 2023, with zonal consultations processing 72 memoranda into 2026. The Not Too Young To Run Act (2018) widened the franchise without reserving seats; the observatory records Nigeria as participation-widening rather than participation-reserving.",
    facts: [
      { label: "Youth definition (policy)", value: "15–29 years" },
      { label: "Oldest institution", value: "National Youth Service Corps (1973)" },
      { label: "Review latency", value: "Successor NYP under review since 2023" },
      { label: "Legislative design", value: "No reserved seats; age-qualification reform (2018)" },
    ],
    recordGaps: [
      "Successor NYP not yet published; consultation record partial",
      "State-level youth commission documentation incomplete",
    ],
    sources: [
      { label: "National Youth Policy 2019–2024", detail: "Expired framework; review supervised by FMYD" },
      { label: "NYP review zonal consultations", detail: "72 memoranda; naltf.gov.ng record (2026)" },
      { label: "Not Too Young To Run Act 2018", detail: "Constitutional amendment lowering age qualifications" },
    ],
  },
  za: {
    id: "za",
    context:
      "South Africa's record is defined by its Presidential anchoring: the NYDA reports through The Presidency under its 2025–2030 strategic plan, and the National Youth Policy 2020–2030 is a ten-year horizon document. Youth Parliament sittings give young people a standing platform inside the legislative calendar; the mid-term review remains the record's thinnest point.",
    facts: [
      { label: "Youth definition (policy)", value: "14–35 years" },
      { label: "Institutional anchor", value: "NYDA reporting through The Presidency" },
      { label: "Policy horizon", value: "Ten years (2020–2030)" },
      { label: "Legislative platform", value: "Youth Parliament sittings (Speaker's Forum)" },
    ],
    recordGaps: [
      "Mid-term review of NYP 2020–2030 not yet published",
      "Municipal youth units documentation partial",
    ],
    sources: [
      { label: "National Youth Policy 2020–2030", detail: "Cross-sectoral framework (gov.za)" },
      { label: "NYDA 5-Year Strategic Plan 2025–2030", detail: "Agency delivery plan and APP" },
      { label: "Parliament Youth Parliament hansard", detail: "2025 sitting record" },
    ],
  },
  gh: {
    id: "gh",
    context:
      "Ghana's National Youth Authority was re-founded by Act 922 in 2016, replacing a colonial-era structure. The Act gave the authority a statutory — not merely administrative — mandate and created district youth authorities; the 2022–2032 National Youth Policy now sits on that statutory base as a decade-long framework.",
    facts: [
      { label: "Youth definition (policy)", value: "15–35 years" },
      { label: "Founding statute", value: "National Youth Authority Act 922 (2016)" },
      { label: "Current framework", value: "National Youth Policy 2022–2032" },
      { label: "Sub-national design", value: "District youth authorities" },
    ],
    recordGaps: [
      "District authority activity reports not centrally published",
      "Awareness of the 2022–2032 policy among young people remains low (2026 reporting)",
    ],
    sources: [
      { label: "National Youth Authority Act 922", detail: "Founding statute (2016)" },
      { label: "National Youth Policy 2022–2032", detail: "Ten-year framework, launched 2022" },
      { label: "National Youth Authority (nya.gov.gh)", detail: "Framework PDF and programme record" },
    ],
  },
  ug: {
    id: "ug",
    context:
      "Uganda operates the region's clearest reserved-seat design: five parliamentary seats elected through electoral colleges, plus district youth councillors, resting on the 1993 National Youth Council statute as amended in 2016. The Lab's working paper asks whether those seats convert presence into influence; a Youth Living Fund pilot (2024–) adds a capital window to the design.",
    facts: [
      { label: "Youth definition (policy)", value: "18–30 years" },
      { label: "Reserved seats", value: "5 parliamentary seats via electoral college" },
      { label: "Sub-national design", value: "District youth councillors" },
      { label: "Council statute", value: "1993, amended 2016 (disability representation)" },
    ],
    recordGaps: [
      "Electoral college composition rules vary by cycle",
      "Youth council budget documentation incomplete",
    ],
    sources: [
      { label: "National Youth Council Act (1993, amended 2016)", detail: "Statutory council structure" },
      { label: "National Youth Policy 2016", detail: "Adopted framework" },
      { label: "Youth Living Fund pilot", detail: "Capital window announced 2024" },
    ],
  },
  rw: {
    id: "rw",
    context:
      "Rwanda's participation runs through council hierarchies and consultative organs rather than reserved parliamentary seats. The record is partially verified: the National Youth Policy implementation plan (2019–2024) is documented, as are Umushyikirano participation windows and YouthConnekt; the exact mandate text of the youth agency remains to be verified from the official gazette.",
    facts: [
      { label: "Youth definition (policy)", value: "14–30 years" },
      { label: "Council structures", value: "National Youth Council hierarchy" },
      { label: "National dialogue", value: "Umushyikirano participation windows" },
      { label: "Implementation plan", value: "NYP implementation plan 2019–2024" },
    ],
    recordGaps: [
      "Agency mandate text not yet verified from official gazette",
      "Council election rules partial",
    ],
    sources: [
      { label: "NYP implementation plan 2019–2024", detail: "Ministry of Youth and Culture record" },
      { label: "National Youth Council", detail: "Council structures documented" },
    ],
  },
  tz: {
    id: "tz",
    context:
      "Tanzania's National Youth Policy dates from 2007 and has been under review for 19 years — the record set's defining 'review latency' case. A statutory National Youth Council with a General Assembly structure exists under its own Act; the review's scope and timetable still have not been published in citable form.",
    facts: [
      { label: "Framework age", value: "National Youth Policy 2007 (19 years)" },
      { label: "Review status", value: "Ongoing; timetable unpublished" },
      { label: "Council statute", value: "Youth Council Act (General Assembly structure)" },
      { label: "Youth definition (policy)", value: "15–35 years (NYP 2007)" },
    ],
    recordGaps: [
      "Review scope and timetable not publicly documented",
      "Participation mechanisms beyond council structures undocumented",
    ],
    sources: [
      { label: "National Youth Policy 2007", detail: "Original framework; afrinype analysis" },
      { label: "National Youth Council Act", detail: "Tanzania elibrary statute record" },
    ],
  },
  et: {
    id: "et",
    context:
      "Ethiopia's youth framework is under active revision: the National Youth Policy 2004 and its 2017 Youth Development Package are documented, as is the Ethiopian Youth Council launched in 2019. The successor policy's scope has not yet been published in citable form, so the record stays partial while institution names verify.",
    facts: [
      { label: "Framework lineage", value: "NYP 2004 + Youth Development Package 2017" },
      { label: "Council platform", value: "Ethiopian Youth Council (launched 2019)" },
      { label: "Record status", value: "Revision under way; partial verification" },
    ],
    recordGaps: ["Revision scope unverified", "Woreda-level council documentation incomplete"],
    sources: [
      { label: "National Youth Policy 2004", detail: "Ministry of Youth, Sports and Culture record" },
      { label: "Ethiopian Youth Council launch", detail: "2019 national platform record" },
    ],
  },
  sn: {
    id: "sn",
    context:
      "Senegal is mid-transition: the Conseil Consultatif des Jeunes (décret 2025-1962) replaces the legacy Conseil National de la Jeunesse, and the Council of Ministers instructed the executive in February 2026 to finalise the new Politique Nationale de la Jeunesse. The record documents the redesign itself — council reform and policy finalisation running in parallel.",
    facts: [
      { label: "Council reform", value: "CCJS replaces CNJS (décret 2025-1962)" },
      { label: "Policy status", value: "New PNJ in finalisation (Feb 2026 instruction)" },
      { label: "Convening", value: "Semaine Nationale de la Jeunesse panels" },
    ],
    recordGaps: ["PNJ text not yet published", "CCJS installation timetable partial"],
    sources: [
      { label: "CCJS décret 2025-1962", detail: "Council redesign decree (Dec 2025)" },
      { label: "Presidence.sn communiqué", detail: "Feb 2026 PNJ finalisation instruction" },
      { label: "RTS coverage", detail: "Council installation reporting" },
    ],
  },
  eg: {
    id: "eg",
    context:
      "Egypt's record is built on lineage: the National Youth Strategy 2009–2014 and its successors are documented, with the Ministry of Youth and Sports as custodian. Participation runs through convening — the World Youth Forum, youth cities, the Presidential Leadership Programme — rather than reserved seats; the current successor strategy is in preparation.",
    facts: [
      { label: "Strategy lineage", value: "NYS 2009–2014 and successor generations" },
      { label: "Custodian", value: "Ministry of Youth and Sports" },
      { label: "Convening platforms", value: "World Youth Forum; youth cities" },
    ],
    recordGaps: ["Successor strategy text unverified", "Council mandates partial"],
    sources: [
      { label: "ILO Employment Policy Gateway", detail: "NYS 2009–2024 lineage record" },
      { label: "EuroMed Youth III study", detail: "Youth policy structures in Egypt" },
    ],
  },
  cm: {
    id: "cm",
    context:
      "Cameroon's record is the weakest of the partial set: MINJES (Youth Affairs and Civic Education) and the CNJC youth council are documented by name, but the framework's status and text cannot currently be verified from an available source.",
    facts: [{ label: "Documented institutions", value: "MINJES; Conseil National de la Jeunesse (CNJC)" }],
    recordGaps: ["Framework status unverified", "Source unavailable"],
    sources: [{ label: "MINJES / CNJC references", detail: "Name-only record; source unavailable" }],
  },
  dz: {
    id: "dz",
    context:
      "Algeria's design is consultative: the Conseil Supérieur de la Jeunesse, established 2023 and chaired by a presidential appointee, gives youth a direct channel to the presidency, while the Ministry of Youth and Sports runs enterprise schemes (ANADE) and hosted the 4th African Youth Forum. The 2020–2024 national youth plan awaits a published successor.",
    facts: [
      { label: "Council body", value: "Conseil Supérieur de la Jeunesse (2023)" },
      { label: "Enterprise support", value: "ANADE (ex-ANSEJ) schemes" },
      { label: "Convening", value: "4th African Youth Forum, Algiers" },
    ],
    recordGaps: ["Successor plan to the 2020–2024 national youth plan unverified"],
    sources: [
      { label: "Ministère de la Jeunesse et des Sports", detail: "Ministry record (mjs.gov.dz)" },
      { label: "Radio Algérie / El Moudjahid", detail: "CSJ and African Youth Forum reporting" },
    ],
  },
  ao: {
    id: "ao",
    context:
      "Angola has moved from framework to delivery: the Política Nacional da Juventude (Presidential Decree 273/19) now carries the Plano de Desenvolvimento da Juventude 2025–2027, approved March 2025 after what the government calls an unprecedented national youth consultation. The CNJ is named the state's strategic partner for implementation.",
    facts: [
      { label: "Framework", value: "PNJ — Presidential Decree 273/19" },
      { label: "Delivery plan", value: "PDJ 2025–2027 (approved March 2025)" },
      { label: "Partner body", value: "Conselho Nacional da Juventude" },
    ],
    recordGaps: ["Provincial implementation reporting partial"],
    sources: [
      { label: "Decreto Presidencial 273/19", detail: "PNJ approval (lex.ao)" },
      { label: "MINJUD / governo.gov.ao", detail: "PDJ 2025–2027 approval record" },
    ],
  },
  bj: {
    id: "bj",
    context:
      "Benin's Politique Nationale de la Jeunesse 2016–2025 defines youth as 15–35 with adolescents 10–14 noted — a broad cohort design. The framework is adopted; the record has not yet verified a published successor or the mechanism detail beyond its consultative action plans.",
    facts: [
      { label: "Framework", value: "PNJ 2016–2025" },
      { label: "Youth definition", value: "15–35 (adolescents 10–14 noted)" },
      { label: "Status", value: "Adopted; successor unverified" },
    ],
    recordGaps: ["Successor framework unverified", "Mechanism documentation thin"],
    sources: [{ label: "PNJ 2016–2025 (FAOLEX)", detail: "Framework document" }],
  },
  bw: {
    id: "bw",
    context:
      "Botswana is mid-reform: the Revised National Youth Policy 2010 remains the current framework while a 2025–2035 policy, a Youth Development Act and a revitalised Botswana National Youth Council are announced. Tirelo Sechaba (national service) and the Youth Development Fund carry the delivery load in the interim.",
    facts: [
      { label: "Current framework", value: "Revised NYP 2010" },
      { label: "Reform package", value: "NYP 2025–2035 + Youth Development Act announced" },
      { label: "Service programme", value: "Tirelo Sechaba" },
    ],
    recordGaps: ["Reform package instruments not yet published"],
    sources: [
      { label: "Revised National Youth Policy 2010", detail: "Framework document (BNYC record)" },
      { label: "MYSC / gov.bw", detail: "Reform announcements 2025–2026" },
    ],
  },
  bf: {
    id: "bf",
    context:
      "Burkina Faso's PNJ lineage runs 2008 → PNJ-BF 2015–2024, with a successor pending under transitional authorities. The Conseil National de la Jeunesse du Burkina Faso and employment funds carry participation and delivery; the policy's seven youth target categories show an unusually differentiated cohort design.",
    facts: [
      { label: "Framework lineage", value: "PNJ 2008 → PNJ-BF 2015–2024" },
      { label: "Cohort design", value: "Seven youth target categories" },
      { label: "Council body", value: "CNJ du Burkina Faso" },
    ],
    recordGaps: ["Successor framework not yet published"],
    sources: [
      { label: "PNJ-BF 2015–2024", detail: "Framework citation (UNFCCC NDC 3.0)" },
      { label: "IDRC policy brief", detail: "Target-category analysis" },
    ],
  },
  bi: {
    id: "bi",
    context:
      "Burundi records a rare configuration: an elected National Youth Council (CNJB, congress 2022) that operates without a statutory framework — documented by local press as an institutional gap — alongside a UNDP-supported National Youth Strategy validated in 2023.",
    facts: [
      { label: "Strategy", value: "Stratégie Nationale de la Jeunesse (2023)" },
      { label: "Council", value: "CNJB — elected, no legal framework" },
      { label: "Custodian", value: "Ministry of Youth, Sports and Culture" },
    ],
    recordGaps: ["CNJB statutory basis absent (documented finding)"],
    sources: [
      { label: "UNDP Burundi", detail: "National Youth Strategy validation record" },
      { label: "Isanganiro / Burundi-Éco", detail: "CNJB governance documentation" },
    ],
  },
  cf: {
    id: "cf",
    context:
      "The Central African Republic's record captures participation under strain: the Conseil National de la Jeunesse Centrafricaine represents youth organisations, and a network of 18 youth houses runs through the Bêkou Fund peacebuilding programme. No verified national framework text is available.",
    facts: [
      { label: "Council body", value: "Conseil National de la Jeunesse Centrafricaine" },
      { label: "Infrastructure", value: "18 youth houses (Bêkou Fund programme)" },
      { label: "Record status", value: "Framework unverified" },
    ],
    recordGaps: ["National framework text unverified"],
    sources: [{ label: "Bêkou Fund / EU project record", detail: "Youth houses and cohesion programme" }],
  },
  td: {
    id: "td",
    context:
      "Chad's record centres on the Conseil National de la Jeunesse du Tchad, whose 5th ordinary congress was convened with ministry support and whose provincial tours document a council alive to its mandate. The national framework text itself remains unverified.",
    facts: [
      { label: "Council body", value: "Conseil National de la Jeunesse du Tchad (CNJT)" },
      { label: "Congress", value: "5th ordinary congress, ministry-supported" },
      { label: "Record status", value: "Framework unverified" },
    ],
    recordGaps: ["National framework text unverified"],
    sources: [{ label: "MJS Tchad / ORTN reporting", detail: "CNJT congress and tours" }],
  },
  km: {
    id: "km",
    context:
      "The Comoros' 2017 National Youth Policy is being updated with EU/ECES support under the Shawiri project (2025) — a small-state record where external partners carry the update process and island associations form the participation base.",
    facts: [
      { label: "Framework", value: "National Youth Policy 2017" },
      { label: "Update process", value: "EU Shawiri project (ECES, 2025)" },
      { label: "Participation base", value: "Island youth associations" },
    ],
    recordGaps: ["Updated policy not yet published"],
    sources: [{ label: "ECES Shawiri project", detail: "NYP update support record" }],
  },
  cg: {
    id: "cg",
    context:
      "Congo (Brazzaville) records the Conseil National de la Jeunesse as the recognised coordination body; the framework's status and text could not be verified, and the record is marked source-unavailable rather than interpolated.",
    facts: [{ label: "Council body", value: "Conseil National de la Jeunesse (CNJ)" }],
    recordGaps: ["Framework status and text unverified"],
    sources: [{ label: "CNJ Brazzaville references", detail: "Council documentation only" }],
  },
  cd: {
    id: "cd",
    context:
      "DR Congo pairs a 2009 Politique Nationale de la Jeunesse with an active council redesign: a new Conseil National de la Jeunesse bureau was installed in September 2025, and an UNSCR 2250 technical secretariat (UNFPA-supported) runs youth-peace programming around the 2023 electoral cycle.",
    facts: [
      { label: "Framework", value: "Politique Nationale de la Jeunesse (2009)" },
      { label: "Council", value: "CNJ — new bureau (September 2025)" },
      { label: "Peace pillar", value: "UNSCR 2250 technical secretariat" },
    ],
    recordGaps: ["Framework revision status unverified"],
    sources: [
      { label: "ACP.cd", detail: "CNJ bureau installation record (2025)" },
      { label: "UNFPA DRC / KAS study", detail: "2250 secretariat and youth engagement" },
    ],
  },
  ci: {
    id: "ci",
    context:
      "Côte d'Ivoire records the set's clearest expired-status case: the PNJ 2016–2020 lapsed, while delivery moved to the Programme Jeunesse du Gouvernement 2026–2030 under the youth ministry (MPJIPSC). The CNJCI council (décret 2012-989), Service Civique National and Agence Emploi Jeunes form the participation and employment infrastructure.",
    facts: [
      { label: "Framework status", value: "PNJ 2016–2020 expired" },
      { label: "Delivery programme", value: "PJGOUV 2026–2030" },
      { label: "Employment agency", value: "Agence Emploi Jeunes (AEJ)" },
      { label: "Service scheme", value: "Service Civique National" },
    ],
    recordGaps: ["Successor PNJ not yet published"],
    sources: [
      { label: "Décret 2012-989", detail: "CNJCI creation decree" },
      { label: "jeunesse.gouv.ci / OECD review", detail: "Ministry and AEJ documentation" },
    ],
  },
  dj: {
    id: "dj",
    context:
      "Djibouti's record is thin but verified at the institutional level: a Ministry of Youth and Culture runs competitions and programmes for the 18–35 cohort, with youth over 70% of the population documented by UNDP. The framework text has not been verified.",
    facts: [
      { label: "Custodian", value: "Ministry of Youth and Culture" },
      { label: "Demographic note", value: "Youth 70%+ of population (UNDP)" },
    ],
    recordGaps: ["Framework text unverified"],
    sources: [{ label: "MJCDjibouti / UNDP Djibouti", detail: "Ministry and demographic records" }],
  },
  er: {
    id: "er",
    context:
      "Eritrea's record is structured around an absence: no civilian national youth policy is verified, the National Union of Eritrean Youth and Students (NUEYS) operates as the primary youth body, and indefinite national service defines the youth cohort. The Lab records this as a structural constraint, not a participation design.",
    facts: [
      { label: "Primary body", value: "NUEYS (non-state union)" },
      { label: "Structural context", value: "Indefinite national service" },
      { label: "Framework", value: "None verified" },
    ],
    recordGaps: ["No citable framework or participation mechanisms"],
    sources: [{ label: "NUEYS / UK Home Office note", detail: "Structural documentation" }],
  },
  sz: {
    id: "sz",
    context:
      "Eswatini's National Youth Policy 2020 launched in September 2020 with the Eswatini National Youth Council and a Youth Enterprise Revolving Fund that approved 90 loans (E3.88m) in 2024/25 — one of the record set's few fund-level reporting lines. Youth Bill consultations continue.",
    facts: [
      { label: "Framework", value: "National Youth Policy 2020" },
      { label: "Fund reporting", value: "YERF: 90 loans, E3.88m (2024/25)" },
      { label: "Council", value: "Eswatini National Youth Council" },
    ],
    recordGaps: ["Youth Bill status partial"],
    sources: [
      { label: "NYP 2020 (natlex)", detail: "Framework document" },
      { label: "Parliament annual report 2025", detail: "YERF lending record" },
    ],
  },
  ga: {
    id: "ga",
    context:
      "Gabon's record is a council-rebuild story: the Conseil National de la Jeunesse du Gabon's normalisation committee was installed in 2026 to relaunch the council under a new youth ministry, with a UN Youth Advisory Committee operating alongside. The framework text remains unverified.",
    facts: [
      { label: "Council rebuild", value: "CNJG normalisation committee (2026)" },
      { label: "UN channel", value: "UN Youth Advisory Committee (CCJ)" },
    ],
    recordGaps: ["Framework text unverified"],
    sources: [{ label: "Gabon Media Time / gabonactu", detail: "CNJG relaunch reporting (2026)" }],
  },
  gm: {
    id: "gm",
    context:
      "The Gambia runs the region's longest-horizon current policy: the National Youth Policy 2019–2028, with a Cabinet sub-committee on youth chaired by the youth minister and delivery through the National Youth Council and the National Youth Service Scheme.",
    facts: [
      { label: "Framework", value: "National Youth Policy 2019–2028" },
      { label: "Cabinet oversight", value: "Youth sub-committee chaired by minister" },
      { label: "Service scheme", value: "National Youth Service Scheme (NYSS)" },
    ],
    recordGaps: ["Mid-term review of the 2019–2028 policy not yet published"],
    sources: [
      { label: "NYP 2019–2028 (nyc.gm)", detail: "Framework document" },
      { label: "NYSS record", detail: "Service scheme documentation" },
    ],
  },
  gn: {
    id: "gn",
    context:
      "Guinea's record is name-only: a youth ministry and a National Youth Council are documented, but no framework text or mechanisms can currently be verified from an available source.",
    facts: [{ label: "Documented structures", value: "Youth ministry; National Youth Council" }],
    recordGaps: ["Framework and mechanisms unverified"],
    sources: [{ label: "Ministry / council references", detail: "Name-only record" }],
  },
  ls: {
    id: "ls",
    context:
      "Lesotho's National Youth Policy 2017–2030 is held by the Ministry of Gender, Youth and Social Development, whose National Volunteer Corps gives youth service an online application platform — a small-state delivery record where the policy horizon (2030) still outlasts most delivery instruments.",
    facts: [
      { label: "Framework", value: "National Youth Policy 2017–2030" },
      { label: "Service platform", value: "National Volunteer Corps" },
      { label: "Custodian", value: "Ministry of Gender, Youth and Social Development" },
    ],
    recordGaps: ["Volunteer Corps participation figures not yet published"],
    sources: [
      { label: "VNR 2022 reference", detail: "NYP 2017–2030 citation" },
      { label: "Ministry launch record", detail: "Volunteer Corps platform" },
    ],
  },
  lr: {
    id: "lr",
    context:
      "Liberia's National Youth Policy 2025–2029 launched in October 2025 with a costed implementation plan — the record set's clearest example of a financing-attached launch. Regional dialogues took the policy to the counties in 2026, and an Open Government Partnership commitment adds digital youth hubs.",
    facts: [
      { label: "Framework", value: "NYP and Costed Action Plan 2025–2029" },
      { label: "Launch", value: "October 2025; county dialogues 2026" },
      { label: "Digital pillar", value: "OGP digital youth hubs commitment" },
    ],
    recordGaps: ["Costed plan disbursement reporting not yet available"],
    sources: [
      { label: "UNFPA Liberia publication", detail: "NYP 2025–2029 document" },
      { label: "UN Women Liberia", detail: "Launch and dialogue reporting" },
    ],
  },
  mg: {
    id: "mg",
    context:
      "Madagascar is one of the few states whose youth policy is a statute: Loi 2004-028 portant Politique Nationale de la Jeunesse, amended 2015. A réactualisation process with UNDP/UNICEF support is under way (2026), and the Observatoire de la Jeunesse tracks implementation.",
    facts: [
      { label: "Legal form", value: "Loi n° 2004-028 (amended by Loi 2015-38)" },
      { label: "Update process", value: "Réactualisation with UNDP/UNICEF (2026)" },
      { label: "Monitor", value: "Observatoire de la Jeunesse" },
    ],
    recordGaps: ["Updated statute not yet published"],
    sources: [
      { label: "Loi 2004-028", detail: "Statutory youth policy (Observatoire record)" },
      { label: "MJS / UNICEF assignment", detail: "PNJ update consultancy (2026)" },
    ],
  },
  mw: {
    id: "mw",
    context:
      "Malawi's National Youth Policy 2023–2028 replaced the 2013 framework, with the National Youth Council of Malawi as coordinator and a National Youth Service framework in build-out. The 2026 National Youth Summit gathered 1,200+ young people — one of the largest documented convening numbers in the record set.",
    facts: [
      { label: "Framework", value: "National Youth Policy 2023–2028" },
      { label: "Coordinator", value: "National Youth Council of Malawi (NYCOM)" },
      { label: "Convening scale", value: "1,200+ at the 2026 National Youth Summit" },
    ],
    recordGaps: ["NYS engagement framework implementation reporting partial"],
    sources: [
      { label: "NYP 2023–2028", detail: "Framework PDF (pachimalawi)" },
      { label: "EU Delegation Malawi", detail: "2026 Youth Summit record" },
    ],
  },
  mr: {
    id: "mr",
    context:
      "Mauritania's Conseil National de la Jeunesse is unusual in being a budgeted state body — budget line 85 in the national treasury — with a reported network of 14,000 registered youth organisations. The framework text remains unverified; the council itself is the verified participation fact.",
    facts: [
      { label: "Council body", value: "Conseil National de la Jeunesse (CNJ)" },
      { label: "Budget status", value: "State budget line (trésor.mr)" },
      { label: "Network scale", value: "~14,000 registered youth organisations" },
    ],
    recordGaps: ["Framework text unverified"],
    sources: [
      { label: "Trésor Public Mauritanie", detail: "CNJ budget line 85" },
      { label: "Radio Mauritanie", detail: "CNJ network reporting" },
    ],
  },
  mu: {
    id: "mu",
    context:
      "Mauritius' National Youth Policy 2016–2030 runs through a dense delivery layer: a National Youth Council club network, youth centres with regional committees, and a ministry policy allocation (Rs 7.5m+) documented by UNESCO's policy monitoring platform.",
    facts: [
      { label: "Framework", value: "National Youth Policy 2016–2030" },
      { label: "Council network", value: "National Youth Council youth clubs" },
      { label: "Policy allocation", value: "Rs 7.5m+ (UNESCO platform)" },
    ],
    recordGaps: ["Successor framework to the 2016–2030 horizon unverified"],
    sources: [{ label: "UNESCO policy monitoring platform", detail: "NYP and ministry allocation record" }],
  },
  ma: {
    id: "ma",
    context:
      "Morocco's record is deliberately conservative: sectoral programmes under the Ministry of Youth, Culture and Communication, the historic maisons de jeunes network, and a PULSE-ART participatory framework are documented — but no unified national youth framework has been verified, so the record stays partial.",
    facts: [
      { label: "Custodian", value: "Ministry of Youth, Culture and Communication" },
      { label: "Infrastructure", value: "Maisons de jeunes network" },
      { label: "Participatory framework", value: "PULSE-ART (decentralised culture)" },
    ],
    recordGaps: ["No unified national youth framework verified"],
    sources: [
      { label: "SAHWA papers / CIDOB", detail: "Moroccan youth policy analysis" },
      { label: "PULSE-ART observatory", detail: "Participatory culture framework" },
    ],
  },
  mz: {
    id: "mz",
    context:
      "Mozambique's Política Nacional da Juventude (2013) is carried by a statutorily regulated council: the Conselho Nacional da Juventude under Decreto 19/2016, a platform of youth associations that signed the inclusive national dialogue memorandum (COTE). The government's Portal da Juventude adds an information channel.",
    facts: [
      { label: "Framework", value: "Política Nacional da Juventude (2013)" },
      { label: "Council statute", value: "Decreto 19/2016" },
      { label: "Dialogue role", value: "CNJ–COTE memorandum (2026)" },
    ],
    recordGaps: ["Framework revision status unverified"],
    sources: [
      { label: "Decreto 19/2016 (FAOLEX)", detail: "CNJ regulation" },
      { label: "CNJ Mozambique record", detail: "Council platform documentation" },
    ],
  },
  na: {
    id: "na",
    context:
      "Namibia's design is the region's most statute-dense: a National Youth Council with its own Act (3 of 2009), a National Youth Service Act (6 of 2005), and National Youth Policy III 2020–2030 mainstreaming youth across the national agenda — all held by the Ministry of Sport, Youth and National Service.",
    facts: [
      { label: "Framework", value: "National Youth Policy III 2020–2030" },
      { label: "Council statute", value: "National Youth Council Act 3 of 2009" },
      { label: "Service statute", value: "National Youth Service Act 6 of 2005" },
    ],
    recordGaps: ["NYP III mid-term reporting not centrally published"],
    sources: [
      { label: "MSYNS downloads", detail: "NYP III and both Acts" },
      { label: "UNFPA Namibia", detail: "NYP III launch record (2021)" },
    ],
  },
  ne: {
    id: "ne",
    context:
      "Niger's Politique Nationale de la Jeunesse 2016–2020 was revised in 2022, and the Conseil National de la Jeunesse du Niger convenes under transitional authorities. A youth-and-sport statistical yearbook gives the record one of the set's few standing data products.",
    facts: [
      { label: "Framework", value: "PNJ 2016–2020, revised 2022" },
      { label: "Council body", value: "Conseil National de la Jeunesse du Niger" },
      { label: "Data product", value: "Youth & sport statistical yearbook" },
    ],
    recordGaps: ["Post-revision implementation reporting thin"],
    sources: [
      { label: "MJS statistical yearbook 2023", detail: "Youth and sport data product" },
      { label: "IDRC ecosystem note", detail: "PNJ revision (2022)" },
    ],
  },
  st: {
    id: "st",
    context:
      "São Tomé & Príncipe records the Conselho Nacional da Juventude as the national representative platform, whose “Juventude com Futuro” project (2026) targets employability against emigration pressure. The framework text remains unverified.",
    facts: [
      { label: "Council body", value: "Conselho Nacional da Juventude (CNJ-STP)" },
      { label: "Project", value: "Juventude com Futuro (2026)" },
    ],
    recordGaps: ["Framework text unverified"],
    sources: [{ label: "RTP África / CNJ-STP record", detail: "Council and project documentation" }],
  },
  sc: {
    id: "sc",
    context:
      "Seychelles' record runs through the Seychelles National Youth Council (registration ages 13–30) under the Ministry of Youth, Sports and Family, with a 2026 policy-coordination capacity build-out documented. The framework text itself has not been verified.",
    facts: [
      { label: "Council body", value: "Seychelles National Youth Council (SNYC)" },
      { label: "Cohort window", value: "Registration ages 13–30" },
      { label: "Custodian", value: "Ministry of Youth, Sports and Family" },
    ],
    recordGaps: ["Framework text unverified"],
    sources: [{ label: "SNYC / egov.sc", detail: "Council and policy records" }],
  },
  sl: {
    id: "sl",
    context:
      "Sierra Leone pairs a statutory commission — NAYCOM under its 2009 Act — with a live review: the National Youth Policy 2020–2030 review launched with parliament in 2026, and a National Youth Service framework is in development. Youth define 15–35 under the Act.",
    facts: [
      { label: "Commission statute", value: "NAYCOM Act 2009" },
      { label: "Review", value: "NYP 2020–2030 review launched 2026" },
      { label: "Youth definition", value: "15–35 (NAYCOM Act)" },
    ],
    recordGaps: ["Reviewed policy not yet published"],
    sources: [
      { label: "NAYCOM Act 2009", detail: "Commission statute" },
      { label: "NAYCOM 2026 reporting", detail: "Review launch record" },
    ],
  },
  so: {
    id: "so",
    context:
      "Somalia's Somali National Youth Policy 2023–2030 is a ten-pillar framework approved by cabinet in May 2023, with an interim Somalia National Youth Council appointed for a two-year term. In the absence of direct elections, the clan-based 4.5 formula shapes parliamentary composition — the record documents the SNYC as the participation channel instead.",
    facts: [
      { label: "Framework", value: "National Youth Policy 2023–2030 (ten pillars)" },
      { label: "Council", value: "Interim Somalia National Youth Council" },
      { label: "Political context", value: "Clan-based 4.5 formula; no direct elections" },
    ],
    recordGaps: ["SNYC permanent establishment pending"],
    sources: [
      { label: "NYP 2023–2030 (moys.gov.so)", detail: "Framework document" },
      { label: "Cabinet approval record (2023)", detail: "Hiiraan reporting" },
    ],
  },
  ss: {
    id: "ss",
    context:
      "South Sudan's National Youth Development Policy 2024 moved through cabinet approval (May 2024) to parliamentary passage (October 2025) — a rare fully-tracked legislative path — with a proposed youth budget earmark under public discussion.",
    facts: [
      { label: "Framework", value: "National Youth Development Policy 2024" },
      { label: "Legislative path", value: "Cabinet 2024 → parliament October 2025" },
      { label: "Open question", value: "Proposed youth budget earmark" },
    ],
    recordGaps: ["Implementation and earmark status partial"],
    sources: [
      { label: "Radio Tamazuj", detail: "Parliamentary passage record (2025)" },
      { label: "Sudan Tribune", detail: "Cabinet approval record (2024)" },
    ],
  },
  tg: {
    id: "tg",
    context:
      "Togo's record is built on its 2023 statutory instruments: a National Youth Council established as an apolitical, autonomous concertation institution in the journal officiel, with a successor national youth policy announced by the government.",
    facts: [
      { label: "Council statute", value: "Statutory, apolitical concertation body (2023)" },
      { label: "Successor policy", value: "New PNJ announced" },
    ],
    recordGaps: ["Successor PNJ text not yet published"],
    sources: [{ label: "Journal officiel togolais (2023)", detail: "Youth council statute" }],
  },
  tn: {
    id: "tn",
    context:
      "Tunisia's Stratégie Nationale Intégrée de la Jeunesse is documented as the framework, with youth centres feeding policy and OECD analysis recording the design. Post-2011 participation critiques — documented co-optation studies — sit in the record as context rather than scoring.",
    facts: [
      { label: "Framework", value: "Stratégie Nationale Intégrée de la Jeunesse" },
      { label: "Infrastructure", value: "Maisons de jeunes network" },
      { label: "Documented critique", value: "Co-optation studies (Arab Reform)" },
    ],
    recordGaps: ["SNIJ implementation reporting partial"],
    sources: [
      { label: "OECD Mediterranean youth review", detail: "SNIJ documentation" },
      { label: "GIZ Tunisia programme", detail: "Youth centre policy feedback record" },
    ],
  },
  zm: {
    id: "zm",
    context:
      "Zambia replaced its 2015 NYP with the 2024 National Youth Policy — verified directly from the ministry's published PDF — and pairs it with a National Youth Development Council running a five-year empowerment partnership. Youth define 15–35 in the 2024 document's lineage.",
    facts: [
      { label: "Framework", value: "National Youth Policy 2024" },
      { label: "Prior framework", value: "2015 NYP (youth 15–35)" },
      { label: "Delivery body", value: "National Youth Development Council" },
    ],
    recordGaps: ["2024 NYP implementation reporting just beginning"],
    sources: [
      { label: "National Youth Policy 2024 (mysa.gov.zm)", detail: "Framework PDF" },
      { label: "NYDC reporting", detail: "Five-year empowerment partnership" },
    ],
  },
  zw: {
    id: "zw",
    context:
      "Zimbabwe stacks a new ministry (Youth Empowerment, Development and Vocational Training, est. September 2023), a National Youth Policy 2020–2025, and a National Youth Empowerment Strategy 2026–2030 launched October 2025 — with Empower Bank as the capital window and a National Youth Service programme running alongside.",
    facts: [
      { label: "Ministry", value: "MYEDVT (est. September 2023)" },
      { label: "Strategy stack", value: "NYP 2020–2025 + YES 2026–2030" },
      { label: "Capital window", value: "Empower Bank" },
    ],
    recordGaps: ["YES 2026–2030 implementation reporting not yet available"],
    sources: [
      { label: "NYP 2020–2025 (zgc.co.zw)", detail: "Framework PDF" },
      { label: "FAO / ministry launch record", detail: "YES 2026–2030 launch (Oct 2025)" },
    ],
  },
  de: {
    id: "de",
    context:
      "Germany anchors the Lab's European comparison set: the federal Jugendstrategie is co-created with young people (an Open Government Partnership commitment) and funded through the Kinder- und Jugendplan — €233m in 2023, the set's largest documented youth budget line — while Länder carry their own youth competence.",
    facts: [
      { label: "Framework", value: "Jugendstrategie der Bundesregierung" },
      { label: "Funding instrument", value: "Kinder- und Jugendplan (€233m, 2023)" },
      { label: "Federal complexity", value: "Länder carry substantial youth competence" },
    ],
    recordGaps: ["Länder-level strategies out of scope for this record"],
    sources: [
      { label: "Jugendstrategie (BMBFSFJ)", detail: "Federal strategy document" },
      { label: "KJP funding record", detail: "2023 budget documentation" },
    ],
  },
  fr: {
    id: "fr",
    context:
      "France's record is partial but structured: the Service National Universel scheme and youth consultative bodies (CNAJEP and regional councils) are documented under the education-and-youth ministry; the current framework text has not been verified from primary sources.",
    facts: [
      { label: "Service scheme", value: "Service National Universel (SNU)" },
      { label: "Consultative body", value: "CNAJEP and regional youth councils" },
    ],
    recordGaps: ["Framework provisions unverified"],
    sources: [{ label: "Ministry of National Education and Youth", detail: "Scheme and council records" }],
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
      "Brazil's design is statutory: the Estatuto da Juventude (Lei 12.795/2013) enumerates youth rights, the SNJ coordinates the national policy, and CONJUVE gives civil-society youth a seat in national deliberation — a rights-plus-council architecture rare in the record set.",
    facts: [
      { label: "Statute", value: "Estatuto da Juventude (Lei 12.795/2013)" },
      { label: "Coordinator", value: "Secretaria Nacional de Juventude" },
      { label: "Council", value: "CONJUVE with civil-society seats" },
    ],
    recordGaps: ["Current national plan status unverified"],
    sources: [
      { label: "Estatuto da Juventude", detail: "Federal statute (2013)" },
      { label: "SNJ (gov.br)", detail: "Policy coordination record" },
    ],
  },
  in: {
    id: "in",
    context:
      "India's lineage moved from NYP 2021 to the National Youth Policy 2025, with the Mera Yuva Bharat (MY Bharat) platform as the volunteering-and-leadership vehicle and the NYKS district youth-club network as the delivery base — participation at population scale.",
    facts: [
      { label: "Framework", value: "National Youth Policy 2025" },
      { label: "Platform", value: "Mera Yuva Bharat (MY Bharat)" },
      { label: "Delivery network", value: "Nehru Yuva Kendra Sangathan clubs" },
    ],
    recordGaps: ["NYP 2025 implementation reporting at an early stage"],
    sources: [
      { label: "NYP 2025 (mybharat)", detail: "Framework document" },
      { label: "Ministry of Youth Affairs and Sports", detail: "Platform and NYKS records" },
    ],
  },
  au: {
    id: "au",
    context:
      "Australia's youth engagement framework is adopted at federal level with the Office for Youth coordinating; state-level schemes are out of scope for this record and noted as a gap.",
    facts: [{ label: "Record status", value: "Federal framework adopted; states out of scope" }],
    recordGaps: ["State-level frameworks not covered"],
    sources: [{ label: "Office for Youth", detail: "Coordination record" }],
  },
  jp: {
    id: "jp",
    context:
      "Japan's design centres on the Children and Families Agency (est. April 2023) as the cross-government command post under the Basic Act on Children's Policy — an institutional consolidation of youth policy rather than a youth-specific framework.",
    facts: [
      { label: "Legal basis", value: "Basic Act on Children's Policy (2023)" },
      { label: "Command post", value: "Children and Families Agency" },
    ],
    recordGaps: ["Youth-specific strategy text out of scope"],
    sources: [{ label: "CFA / Japanese Law Translation", detail: "Basic Act record" }],
  },
  gb: {
    id: "gb",
    context:
      "The UK's National Youth Strategy “Youth Matters” (December 2025) was co-produced with more than 14,000 young people across England — one of the largest documented consultation bases in the record set — with Young Future Hubs and the Million Hours Fund carrying delivery.",
    facts: [
      { label: "Framework", value: "National Youth Strategy (Dec 2025)" },
      { label: "Consultation base", value: "14,000+ young people co-produced" },
      { label: "Delivery", value: "Young Future Hubs; Million Hours Fund" },
    ],
    recordGaps: ["Devolved nations' strategies out of scope"],
    sources: [
      { label: "gov.uk / DCMS", detail: "Strategy publication record" },
      { label: "National Youth Agency", detail: "Co-production documentation" },
    ],
  },
  ca: {
    id: "ca",
    context:
      "Canada's Youth Policy (2019) is explicitly “created for youth, by youth”, carried by the Prime Minister's Youth Council and State of Youth Report cycles, with the second report published in 2025 — a whole-of-government design without a statutory base.",
    facts: [
      { label: "Framework", value: "Canada's Youth Policy (2019)" },
      { label: "Advisory model", value: "Prime Minister's Youth Council" },
      { label: "Reporting cycle", value: "State of Youth Report (2nd, 2025)" },
    ],
    recordGaps: ["Provincial youth policies out of scope"],
    sources: [
      { label: "PM of Canada launch record", detail: "2019 policy launch" },
      { label: "ESDC QP note", detail: "State of Youth 2025 reference" },
    ],
  },
  mx: {
    id: "mx",
    context:
      "Mexico's record follows the OECD Youth Policy Toolkit's 2024 documentation of its national youth strategy, delivered through INAJUVE; the strategy text itself has not been verified from a primary source.",
    facts: [{ label: "Custodian", value: "Instituto Mexicano de la Juventud (INAJUVE)" }],
    recordGaps: ["Strategy text unverified"],
    sources: [{ label: "OECD Youth Policy Toolkit (2024)", detail: "Strategy documentation" }],
  },
  co: {
    id: "co",
    context:
      "Colombia's Ley Estatutaria de Juventudes (2020) builds a parallel participation system — the Sistema Nacional de Juventudes with territorial youth councils — rather than reserving congressional seats; a statutory-parallel design documented at the level of the presidential youth counsellor's office.",
    facts: [
      { label: "Statute", value: "Ley Estatutaria de Juventudes (2020)" },
      { label: "Participation system", value: "Sistema Nacional de Juventudes" },
      { label: "Territorial layer", value: "Consejos territoriales de juventud" },
    ],
    recordGaps: ["Territorial council election reporting partial"],
    sources: [{ label: "Ley Estatutaria de Juventudes", detail: "Statutory participation system" }],
  },
  id: {
    id: "id",
    context:
      "Indonesia's design rests on its Youth Law — Undang-Undang Kepemudaan No. 40/2009 — with the Ministry of Youth and Sports running organisation-empowerment programmes; a law-first architecture where the framework is statute rather than policy document.",
    facts: [
      { label: "Legal basis", value: "Youth Law No. 40/2009" },
      { label: "Custodian", value: "Ministry of Youth and Sports" },
    ],
    recordGaps: ["Current national strategy text unverified"],
    sources: [{ label: "Undang-Undang Kepemudaan 40/2009", detail: "Youth Law record" }],
  },
  nz: {
    id: "nz",
    context:
      "New Zealand's Child and Youth Strategy 2024–27 sets the whole-of-government frame, with the Ministry of Youth Development's Youth Plan — Voice, Leadership, Action — as the participation instrument and the Oranga Tamariki Action Plan targeting young people with the greatest needs.",
    facts: [
      { label: "Strategy", value: "Child and Youth Strategy 2024–27" },
      { label: "Participation plan", value: "Youth Plan: Voice, Leadership, Action" },
      { label: "Needs focus", value: "Oranga Tamariki Action Plan" },
    ],
    recordGaps: ["Youth-specific framework separate from the child strategy"],
    sources: [
      { label: "MSD strategy record", detail: "Child and Youth Strategy 2024–27" },
      { label: "MYD Youth Plan", detail: "Participation plan record" },
    ],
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
    year: "2023",
    title: "Somalia's ten-pillar framework",
    body: "Somalia's cabinet approves the Somali National Youth Policy 2023-2030, a ten-pillar framework that also mandates establishing a national youth council.",
    scope: "national",
    countryIds: ["so"],
    tone: "violet",
  },
  {
    year: "2024",
    title: "Zambia and South Sudan legislate frameworks",
    body: "Zambia publishes its 2024 National Youth Policy, and South Sudan's cabinet approves the National Youth Development Policy — the year's wave of new frameworks.",
    scope: "sub-regional",
    countryIds: ["zm", "ss"],
    tone: "forest",
  },
  {
    year: "2025",
    title: "Liberia attaches money to participation",
    body: "Liberia launches its National Youth Policy with a costed implementation plan — a financing-attached launch still rare in the record set.",
    scope: "national",
    countryIds: ["lr"],
    tone: "violet",
  },
  {
    year: "2025",
    title: "The UK rejoins the framework map",
    body: "The UK's National Youth Strategy, co-produced with 14,000+ young people, becomes the first England-wide youth strategy of its generation.",
    scope: "national",
    countryIds: ["gb"],
    tone: "forest",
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
      { countryId: "mg", value: 22 },
      { countryId: "tz", value: 19 },
      { countryId: "bw", value: 16 },
      { countryId: "mz", value: 13 },
      { countryId: "br", value: 13 },
      { countryId: "bj", value: 10 },
      { countryId: "ci", value: 10 },
      { countryId: "mu", value: 10 },
      { countryId: "ug", value: 10 },
      { countryId: "ls", value: 9 },
      { countryId: "za", value: 6 },
      { countryId: "ke", value: 7 },
      { countryId: "ng", value: 7 },
      { countryId: "rw", value: 7 },
      { countryId: "gm", value: 7 },
      { countryId: "ao", value: 7 },
      { countryId: "ca", value: 7 },
      { countryId: "de", value: 6 },
      { countryId: "dz", value: 6 },
      { countryId: "zw", value: 6 },
      { countryId: "sl", value: 6 },
      { countryId: "na", value: 6 },
      { countryId: "sz", value: 6 },
      { countryId: "fr", value: 5 },
      { countryId: "au", value: 5 },
      { countryId: "so", value: 3 },
      { countryId: "mw", value: 3 },
      { countryId: "jp", value: 3 },
      { countryId: "ss", value: 2 },
      { countryId: "zm", value: 2 },
      { countryId: "gh", value: 4 },
      { countryId: "gb", value: 1 },
      { countryId: "lr", value: 1 },
      { countryId: "in", value: 1 },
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
      { countryId: "ke", value: 5 },
      { countryId: "ng", value: 5 },
      { countryId: "za", value: 4 },
      { countryId: "gh", value: 4 },
      { countryId: "ug", value: 4 },
      { countryId: "rw", value: 3 },
      { countryId: "ao", value: 3 },
      { countryId: "na", value: 3 },
      { countryId: "zw", value: 3 },
      { countryId: "tz", value: 2 },
      { countryId: "et", value: 2 },
      { countryId: "sn", value: 2 },
      { countryId: "eg", value: 2 },
      { countryId: "cm", value: 2 },
      { countryId: "dz", value: 2 },
      { countryId: "bw", value: 2 },
      { countryId: "bf", value: 2 },
      { countryId: "bi", value: 2 },
      { countryId: "cd", value: 2 },
      { countryId: "ci", value: 2 },
      { countryId: "sz", value: 2 },
      { countryId: "gm", value: 2 },
      { countryId: "ls", value: 2 },
      { countryId: "lr", value: 2 },
      { countryId: "mg", value: 2 },
      { countryId: "mw", value: 2 },
      { countryId: "mz", value: 2 },
      { countryId: "ne", value: 2 },
      { countryId: "sl", value: 2 },
      { countryId: "so", value: 2 },
      { countryId: "ss", value: 2 },
      { countryId: "tn", value: 2 },
      { countryId: "zm", value: 2 },
      { countryId: "de", value: 2 },
      { countryId: "br", value: 2 },
      { countryId: "in", value: 2 },
      { countryId: "ca", value: 2 },
      { countryId: "gb", value: 2 },
      { countryId: "bj", value: 1 },
      { countryId: "cf", value: 1 },
      { countryId: "td", value: 1 },
      { countryId: "km", value: 1 },
      { countryId: "cg", value: 1 },
      { countryId: "dj", value: 1 },
      { countryId: "er", value: 1 },
      { countryId: "ga", value: 1 },
      { countryId: "gn", value: 1 },
      { countryId: "ml", value: 1 },
      { countryId: "mr", value: 1 },
      { countryId: "mu", value: 1 },
      { countryId: "ma", value: 2 },
      { countryId: "st", value: 1 },
      { countryId: "sc", value: 1 },
      { countryId: "tg", value: 1 },
      { countryId: "fr", value: 1 },
      { countryId: "us", value: 1 },
      { countryId: "au", value: 1 },
      { countryId: "jp", value: 1 },
      { countryId: "mx", value: 1 },
      { countryId: "co", value: 1 },
      { countryId: "id", value: 1 },
      { countryId: "nz", value: 1 },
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
  /* ---- September 2026 verification-pass expansion ---- */
  {
    id: "dz-plan",
    title: "Plan national de la jeunesse 2020-2024 (Algeria)",
    countryId: "dz",
    year: "2020",
    type: "Strategy or plan",
    status: "Partial text",
    note: "Commission installed 2020; successor plan not yet published.",
  },
  {
    id: "ao-pnj",
    title: "Politica Nacional da Juventude - Decreto Presidencial 273/19 (Angola)",
    countryId: "ao",
    year: "2019",
    type: "National youth policy",
    status: "Indexed",
    note: "Presidential decree; aligned with the African Youth Charter.",
  },
  {
    id: "ao-pdj",
    title: "Plano de Desenvolvimento da Juventude 2025-2027 (Angola)",
    countryId: "ao",
    year: "2025",
    type: "Strategy or plan",
    status: "Indexed",
    note: "Approved March 2025; names the CNJ a strategic partner of the state.",
  },
  {
    id: "bj-pnj",
    title: "Politique Nationale de la Jeunesse 2016-2025 (Benin)",
    countryId: "bj",
    year: "2016",
    type: "National youth policy",
    status: "Indexed",
    note: "FAOLEX record; youth 15-35 with adolescents 10-14 noted.",
  },
  {
    id: "bw-pnj",
    title: "Revised National Youth Policy 2010 (Botswana)",
    countryId: "bw",
    year: "2010",
    type: "National youth policy",
    status: "Indexed",
    note: "Current framework; 2025-2035 successor and Youth Development Act announced.",
  },
  {
    id: "bf-pnj",
    title: "Politique Nationale de la Jeunesse PNJ-BF 2015-2024 (Burkina Faso)",
    countryId: "bf",
    year: "2015",
    type: "National youth policy",
    status: "Partial text",
    note: "74-page framework cited in national climate reporting; successor pending.",
  },
  {
    id: "bi-snj",
    title: "Strategie Nationale de la Jeunesse (Burundi)",
    countryId: "bi",
    year: "2023",
    type: "Strategy or plan",
    status: "In review",
    note: "Validated technically November 2023 (UNDP-supported).",
  },
  {
    id: "cd-pnj",
    title: "Politique Nationale de la Jeunesse (DR Congo)",
    countryId: "cd",
    year: "2009",
    type: "National youth policy",
    status: "Partial text",
    note: "Ministry of Youth and Sports framework; revision status unverified.",
  },
  {
    id: "ci-pnj",
    title: "Politique Nationale de la Jeunesse 2016-2020 (Cote d'Ivoire)",
    countryId: "ci",
    year: "2016",
    type: "National youth policy",
    status: "Indexed",
    note: "Expired framework; PJGOUV 2026-2030 now in delivery.",
  },
  {
    id: "ci-cnjci",
    title: "Decreto 2012-989 creating the CNJCI (Cote d'Ivoire)",
    countryId: "ci",
    year: "2012",
    type: "Council document",
    status: "Indexed",
    note: "Council creation decree; renamed Conseil National des Jeunes in 2016.",
  },
  {
    id: "gm-nyp",
    title: "National Youth Policy of The Gambia 2019-2028",
    countryId: "gm",
    year: "2019",
    type: "National youth policy",
    status: "Indexed",
    pages: 60,
    note: "Ten-year framework; Cabinet sub-committee design documented.",
  },
  {
    id: "lr-nyp",
    title: "Liberia National Youth Policy and Action Plan 2025-2029",
    countryId: "lr",
    year: "2025",
    type: "National youth policy",
    status: "Indexed",
    note: "Launched October 2025 with a costed implementation plan (UNFPA/UN Women).",
  },
  {
    id: "mg-loi",
    title: "Loi 2004-028 portant Politique Nationale de la Jeunesse (Madagascar)",
    countryId: "mg",
    year: "2004",
    type: "Act or statute",
    status: "Indexed",
    note: "Statutory youth policy, amended by Loi 2015-38; reactualisation under way.",
  },
  {
    id: "mw-nyp",
    title: "National Youth Policy 2023-2028 (Malawi)",
    countryId: "mw",
    year: "2023",
    type: "National youth policy",
    status: "Indexed",
    note: "Successor to the 2013 NYP; NYCOM coordination documented.",
  },
  {
    id: "na-nyp3",
    title: "National Youth Policy III 2020-2030 (Namibia)",
    countryId: "na",
    year: "2020",
    type: "National youth policy",
    status: "Indexed",
    note: "Third revision; mainstreaming youth development into the national agenda.",
  },
  {
    id: "na-nyc-act",
    title: "National Youth Council Act 3 of 2009 (Namibia)",
    countryId: "na",
    year: "2009",
    type: "Act or statute",
    status: "Indexed",
    note: "Council statute; paired with the National Youth Service Act 6 of 2005.",
  },
  {
    id: "ne-pnj",
    title: "Politique Nationale de la Jeunesse 2016-2020, revised (Niger)",
    countryId: "ne",
    year: "2022",
    type: "National youth policy",
    status: "Partial text",
    note: "Revision documented in the ecosystem review; yearbook data product indexed.",
  },
  {
    id: "zm-nyp",
    title: "National Youth Policy 2024 (Zambia)",
    countryId: "zm",
    year: "2024",
    type: "National youth policy",
    status: "Indexed",
    note: "Ministry-published PDF; builds on the 2015 NYP and its action plan.",
  },
  {
    id: "zw-nyp",
    title: "National Youth Policy 2020-2025 (Zimbabwe)",
    countryId: "zw",
    year: "2020",
    type: "National youth policy",
    status: "Indexed",
    note: "Reviewed 2013 lineage; MYEDVT ministry created September 2023.",
  },
  {
    id: "zw-yes",
    title: "National Youth Empowerment Strategy 2026-2030 (Zimbabwe)",
    countryId: "zw",
    year: "2025",
    type: "Strategy or plan",
    status: "Indexed",
    note: "Launched October 2025; Empower Bank as the capital window.",
  },
  {
    id: "sz-nyp",
    title: "National Youth Policy 2020 (Eswatini)",
    countryId: "sz",
    year: "2020",
    type: "National youth policy",
    status: "Indexed",
    note: "Launched September 2020; natlex record.",
  },
  {
    id: "sz-yerf",
    title: "Youth Enterprise Revolving Fund annual performance (Eswatini)",
    countryId: "sz",
    year: "2025",
    type: "Budget or fund report",
    status: "Partial text",
    note: "90 loans, E3.88m approved in 2024/25 (parliament annual report).",
  },
  {
    id: "sn-ccjs",
    title: "Decreto 2025-1962 creating the Conseil Consultatif des Jeunes (Senegal)",
    countryId: "sn",
    year: "2025",
    type: "Council document",
    status: "Indexed",
    note: "Replaces the CNJS; installation process documented through 2026.",
  },
  {
    id: "so-nyp",
    title: "Somali National Youth Policy 2023-2030",
    countryId: "so",
    year: "2023",
    type: "National youth policy",
    status: "Indexed",
    note: "Ten pillars; cabinet approval May 2023; SNYC establishment pillar.",
  },
  {
    id: "ss-nyp",
    title: "National Youth Development Policy 2024 (South Sudan)",
    countryId: "ss",
    year: "2024",
    type: "National youth policy",
    status: "Indexed",
    note: "Cabinet approval May 2024; parliamentary passage October 2025.",
  },
  {
    id: "sl-nyp",
    title: "National Youth Policy 2020-2030 (Sierra Leone)",
    countryId: "sl",
    year: "2020",
    type: "National youth policy",
    status: "In review",
    note: "Review launched with parliament 2026; NAYCOM Act 2009 basis.",
  },
  {
    id: "tg-cnj",
    title: "Journal officiel - National Youth Council statute (Togo)",
    countryId: "tg",
    year: "2023",
    type: "Act or statute",
    status: "Partial text",
    note: "Apolitical, autonomous concertation institution.",
  },
  {
    id: "tn-snij",
    title: "Strategie Nationale Integree de la Jeunesse (Tunisia)",
    countryId: "tn",
    year: "2021",
    type: "Strategy or plan",
    status: "Partial text",
    note: "OECD-documented; youth centres feed the national policy.",
  },
  {
    id: "ma-sahwa",
    title: "National youth policies - the case of Morocco (SAHWA/CIDOB)",
    countryId: "ma",
    year: "2015",
    type: "Review or evaluation",
    status: "Indexed",
    note: "Documents the sectoral, non-unified structure of Moroccan youth policy.",
  },
  {
    id: "mz-cnj",
    title: "Decreto 19/2016 - Conselho Nacional da Juventude (Mozambique)",
    countryId: "mz",
    year: "2016",
    type: "Council document",
    status: "Indexed",
    note: "Statutory regulation of the CNJ platform of youth associations.",
  },
  {
    id: "mu-nyp",
    title: "National Youth Policy 2016-2030 (Mauritius)",
    countryId: "mu",
    year: "2016",
    type: "National youth policy",
    status: "Partial text",
    note: "UNESCO policy-monitoring record; Rs 7.5m+ annual allocation.",
  },
  {
    id: "mr-cnj",
    title: "CNJ budget line and network record (Mauritania)",
    countryId: "mr",
    year: "2025",
    type: "Budget or fund report",
    status: "Partial text",
    note: "Budget line 85 (tresor.mr); ~14,000 organisation network reported.",
  },
  {
    id: "ls-nyp",
    title: "Lesotho National Youth Policy 2017-2030",
    countryId: "ls",
    year: "2017",
    type: "National youth policy",
    status: "Partial text",
    note: "Cited in the 2022 VNR; volunteer corps delivery documented.",
  },
  {
    id: "km-nyp",
    title: "National Youth Policy 2017 (Comoros)",
    countryId: "km",
    year: "2017",
    type: "National youth policy",
    status: "Partial text",
    note: "Cited in Adaptation Fund documentation; ECES-supported update under way.",
  },
  {
    id: "ke-nyota",
    title: "NYOTA project disbursement record (Kenya)",
    countryId: "ke",
    year: "2026",
    type: "Budget or fund report",
    status: "Partial text",
    note: "KSh 3bn disbursed to youth enterprises by mid-2026 (State Department).",
  },
  {
    id: "ng-review",
    title: "National Youth Policy review consultations (Nigeria)",
    countryId: "ng",
    year: "2026",
    type: "Review or evaluation",
    status: "Partial text",
    note: "72 memos across zonal sittings; successor policy unpublished.",
  },
  {
    id: "za-nyda-app",
    title: "NYDA Annual Performance Plan 2025/26 (South Africa)",
    countryId: "za",
    year: "2025",
    type: "Budget or fund report",
    status: "Indexed",
    note: "Delivers the NYP 2020-2030 through the agency's 2025-2030 strategic plan.",
  },
  {
    id: "gh-nyp22",
    title: "National Youth Policy 2022-2032 (Ghana)",
    countryId: "gh",
    year: "2022",
    type: "National youth policy",
    status: "Indexed",
    pages: 105,
    note: "Ten-year framework launched at the first National Youth Conference.",
  },
  {
    id: "jp-children-act",
    title: "Basic Act on Children's Policy (Japan)",
    countryId: "jp",
    year: "2023",
    type: "Act or statute",
    status: "Indexed",
    note: "Legal basis for the Children and Families Agency (est. April 2023).",
  },
  {
    id: "gb-nys",
    title: "National Youth Strategy Youth Matters (United Kingdom)",
    countryId: "gb",
    year: "2025",
    type: "Strategy or plan",
    status: "Indexed",
    note: "Published December 2025; co-produced with 14,000+ young people.",
  },
  {
    id: "ca-nyp",
    title: "Canada's Youth Policy",
    countryId: "ca",
    year: "2019",
    type: "Strategy or plan",
    status: "Indexed",
    note: "Whole-of-government design; PM's Youth Council advisory model.",
  },
  {
    id: "ca-soy",
    title: "State of Youth Report, second edition (Canada)",
    countryId: "ca",
    year: "2025",
    type: "Review or evaluation",
    status: "In review",
    note: "Six youth-identified themes; Government Actions tracker.",
  },
  {
    id: "br-estatuto",
    title: "Estatuto da Juventude - Lei 12.795/2013 (Brazil)",
    countryId: "br",
    year: "2013",
    type: "Act or statute",
    status: "Indexed",
    note: "Statutory youth rights; SNJ coordinates, CONJUVE deliberates.",
  },
  {
    id: "in-nyp25",
    title: "National Youth Policy 2025 (India)",
    countryId: "in",
    year: "2025",
    type: "National youth policy",
    status: "Indexed",
    note: "MY Bharat platform as the delivery vehicle; NYKS network.",
  },
  {
    id: "nz-strategy",
    title: "Child and Youth Strategy 2024-27 (New Zealand)",
    countryId: "nz",
    year: "2024",
    type: "Strategy or plan",
    status: "Indexed",
    note: "One vision, six outcomes, three priorities; MYD Youth Plan attached.",
  },
  {
    id: "co-ley",
    title: "Ley Estatutaria de Juventudes (Colombia)",
    countryId: "co",
    year: "2020",
    type: "Act or statute",
    status: "Indexed",
    note: "Sistema Nacional de Juventudes with territorial youth councils.",
  },
  {
    id: "id-uu40",
    title: "Undang-Undang Kepemudaan No. 40/2009 (Indonesia)",
    countryId: "id",
    year: "2009",
    type: "Act or statute",
    status: "Indexed",
    note: "Youth Law; empowerment of youth organisations is the core mandate.",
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
  "The record set is a research preview: 49 structured and partial African records against 54 mapped states, plus 14 comparison-region records. Five states (Cabo Verde, Equatorial Guinea, Guinea-Bissau, Libya, Sudan) remain open gaps and are reported as gaps.",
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
      "Full-coverage pass: 38 African records added or upgraded; 49 of 54 states now structured or partial",
      "Zambia 2024 NYP, Malawi 2023-2028, Liberia 2025-2029, Ghana 2022-2032, Zimbabwe YES 2026-2030 and the UK Youth Matters strategy indexed",
      "Kenya fund consolidation (Biashara Kenya) and NYOTA disbursements documented; Nigeria review latency updated",
      "Comparison set rebuilt: Germany, Brazil, India, Japan, UK, Canada, Colombia, Indonesia, New Zealand records opened or upgraded",
      "Documents register expanded to 84 entries; indicators recomputed across 57 countries",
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
