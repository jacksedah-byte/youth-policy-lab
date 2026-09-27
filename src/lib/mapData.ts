/**
 * Geographic + observatory data for the Lab's maps.
 *
 * Cartography comes from @svg-maps/world (Natural Earth–derived, real country
 * paths). The Africa map is derived from the same paths so both maps share
 * identical, accurate geography.
 *
 * Every country record is explicitly labelled:
 *  - "covered"   → structured record populated from cited public sources
 *  - "partial"   → some fields verified, rest unavailable
 *  - "unavailable" → no record yet; the map says "Data unavailable"
 *
 * September 2026 pass: 49 of 54 African states now carry a structured or
 * partial record; 5 states remain open gaps (Cabo Verde, Equatorial Guinea,
 * Guinea-Bissau, Libya, Sudan) and are reported as gaps, not interpolated.
 */

export type DataQuality = "verified" | "partially-verified" | "source-unavailable" | "under-review";

export type PolicyStatus =
  | "Proposed"
  | "Under consultation"
  | "Draft"
  | "Adopted"
  | "Implemented"
  | "Under review"
  | "Expired";

export type Region =
  | "Africa"
  | "Europe"
  | "Asia"
  | "North America"
  | "Latin America & Caribbean"
  | "Oceania";

export interface CountryRecord {
  id: string; // iso2 lowercase — matches @svg-maps/world ids
  name: string;
  region: Region;
  /** Sub-regional grouping used on the Africa map. */
  subRegion?:
    | "North Africa"
    | "West Africa"
    | "Central Africa"
    | "East Africa"
    | "Southern Africa";
  availability: "covered" | "partial" | "unavailable";
  quality?: DataQuality;
  lastUpdated?: string;
  /** Youth policy framework — status only, never a score. */
  policyStatus?: PolicyStatus;
  policyName?: string;
  institution?: string;
  participationMechanisms?: string[];
  politicalRepresentation?: string;
  documents?: number;
}

/* ------------------------------------------------------------------ */
/* Region membership — keyed by the svg-map country id                */
/* ------------------------------------------------------------------ */

export const AFRICA_IDS = new Set([
  "dz", "ao", "bj", "bw", "bf", "bi", "cm", "cv", "cf", "td", "km", "cg",
  "cd", "ci", "dj", "eg", "gq", "er", "sz", "et", "ga", "gm", "gh", "gn",
  "gw", "ke", "ls", "lr", "ly", "mg", "mw", "ml", "mr", "mu", "ma", "mz",
  "na", "ne", "ng", "rw", "st", "sn", "sc", "sl", "so", "za", "ss", "sd",
  "tz", "tg", "tn", "ug", "zm", "zw",
]);

export const REGION_IDS: Record<Region, string[]> = {
  Africa: [...AFRICA_IDS],
  Europe: [
    "al", "ad", "at", "by", "be", "ba", "bg", "hr", "cz", "dk", "ee", "fi",
    "fr", "de", "gr", "hu", "is", "ie", "it", "lv", "li", "lt", "lu", "mt",
    "md", "mc", "me", "nl", "mk", "no", "pl", "pt", "ro", "ru", "sm", "rs",
    "sk", "si", "es", "se", "ch", "ua", "gb", "va",
  ],
  Asia: [
    "af", "am", "az", "bh", "bd", "bt", "bn", "kh", "cn", "cy", "ge", "in",
    "id", "ir", "iq", "il", "jp", "jo", "kz", "kw", "kg", "la", "lb", "my",
    "mv", "mn", "mm", "np", "kp", "om", "pk", "ph", "qa", "sa", "sg", "kr",
    "lk", "sy", "tw", "tj", "th", "tl", "tr", "tm", "ae", "uz", "vn", "ye",
  ],
  "North America": ["ca", "us", "mx"],
  "Latin America & Caribbean": [
    "ar", "bs", "bb", "bz", "bo", "br", "cl", "co", "cr", "cu", "dm", "do",
    "ec", "sv", "gd", "gt", "gy", "ht", "hn", "jm", "ni", "pa", "py", "pe",
    "kn", "lc", "vc", "sr", "tt", "uy", "ve",
  ],
  Oceania: ["au", "fj", "ki", "mh", "fm", "nr", "nz", "pw", "pg", "sb", "to", "tv", "vu", "ws"],
};

/** Pin anchors — each regional pin snaps to a representative country path. */
export const REGION_ANCHORS: Record<Region, string> = {
  Africa: "ng",
  Europe: "de",
  Asia: "cn",
  "North America": "us",
  "Latin America & Caribbean": "br",
  Oceania: "au",
};

export const SUBREGION_IDS: Record<
  "North Africa" | "West Africa" | "Central Africa" | "East Africa" | "Southern Africa",
  string[]
> = {
  "North Africa": ["dz", "eg", "ly", "ma", "tn"],
  "West Africa": ["bj", "bf", "cv", "ci", "gm", "gh", "gn", "gw", "lr", "ml", "mr", "ne", "ng", "sn", "sl", "tg"],
  "Central Africa": ["ao", "cm", "cf", "td", "cg", "cd", "gq", "ga", "st"],
  "East Africa": ["bi", "km", "dj", "er", "et", "ke", "rw", "sc", "so", "ss", "sd", "tz", "ug"],
  "Southern Africa": ["bw", "sz", "ls", "mw", "mz", "na", "za", "zm", "zw", "mg", "mu"],
};

/* ------------------------------------------------------------------ */
/* Country records                                                     */
/* ------------------------------------------------------------------ */

export const COUNTRIES: CountryRecord[] = [
  {
    id: "ke",
    name: "Kenya",
    region: "Africa",
    subRegion: "East Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName: "Kenya Youth Development Policy 2019 (Sessional Paper)",
    institution:
      "State Department for Youth Affairs; National Youth Council (NYC Act, 2009); NYOTA project office",
    participationMechanisms: [
      "National Youth Council structures and elections",
      "Youth Enterprise Development Fund (2006) and Uwezo Fund — consolidated into Biashara Kenya (2024)",
      "NYOTA youth enterprise project — KSh 3bn disbursed by mid-2026",
      "County youth forums across the 47 devolved counties",
    ],
    politicalRepresentation:
      "Youth compete for all seats through the general franchise; no reserved youth seats. Article 55 of the 2010 Constitution anchors youth rights; the two-thirds gender rule shapes candidate lists rather than age.",
    documents: 5,
  },
  {
    id: "ng",
    name: "Nigeria",
    region: "Africa",
    subRegion: "West Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "September 2026",
    policyStatus: "Under review",
    policyName:
      "National Youth Policy 2019–2024 (successor under review since 2023)",
    institution:
      "Federal Ministry of Youth Development; National Youth Service Corps (Decree 24, 1973)",
    participationMechanisms: [
      "National Youth Service Corps — graduate mobilisation since 1973",
      "National Youth Parliament of Nigeria",
      "NYP review consultations — 72 memoranda processed across zonal sittings (2025–2026)",
      "Not Too Young To Run provisions",
    ],
    politicalRepresentation:
      "The Not Too Young To Run Act (2018) lowered age qualifications for elected office to 25 (House) and 30 (Senate, Governor). No seats are reserved for youth.",
    documents: 5,
  },
  {
    id: "za",
    name: "South Africa",
    region: "Africa",
    subRegion: "Southern Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName: "National Youth Policy 2020–2030",
    institution:
      "National Youth Development Agency (NYDA Act 2008, reporting through The Presidency); Department of Women, Youth and Persons with Disabilities",
    participationMechanisms: [
      "NYDA grant and development programmes under the 2025–2030 strategic plan",
      "Youth Parliament sittings convened by the Speaker's Forum",
      "Provincial youth commissions and municipal youth units",
    ],
    politicalRepresentation:
      "List-based proportional representation without youth quotas; the IEC reports youth candidate representation each electoral cycle.",
    documents: 4,
  },
  {
    id: "gh",
    name: "Ghana",
    region: "Africa",
    subRegion: "West Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName: "National Youth Policy 2022–2032",
    institution:
      "National Youth Authority (Act 922, 2016), under the Ministry of Youth and Sports",
    participationMechanisms: [
      "National Youth Authority programmes and the 2022–2032 framework",
      "District youth authorities with statutory backing",
      "National Youth Conference convening (first held 2022 at policy launch)",
      "Youth Employment Agency placement schemes",
    ],
    politicalRepresentation:
      "No reserved youth seats; representation through the general franchise, the appointed district assembly youth slots, and statutory district youth authorities.",
    documents: 4,
  },
  {
    id: "ug",
    name: "Uganda",
    region: "Africa",
    subRegion: "East Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "National Youth Policy 2016",
    institution:
      "Ministry of Gender, Labour and Social Development; National Youth Council (Statute 1993, amended 2016)",
    participationMechanisms: [
      "Reserved youth seats in Parliament (5 seats, electoral college)",
      "District youth councillors across local governments",
      "National Youth Council statutory structures",
      "Youth Living Fund pilot (2024–)",
    ],
    politicalRepresentation:
      "Five parliamentary seats reserved for youth representatives, elected through electoral colleges, plus district youth councillor positions — the region's oldest running reserved-seat design.",
    documents: 4,
  },
  {
    id: "rw",
    name: "Rwanda",
    region: "Africa",
    subRegion: "East Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "National Youth Policy (2019–2024 implementation plan)",
    institution:
      "National Youth Council; Ministry of Youth and Arts (MINIYOUTH)",
    participationMechanisms: [
      "National Youth Council hierarchy from village to national level",
      "Youth delegates in consultative forums",
      "Umushyikirano (national dialogue) participation windows",
      "YouthConnekt Rwanda engagement platform",
    ],
    politicalRepresentation:
      "Youth representatives participate through council hierarchies and consultative organs rather than reserved parliamentary seats.",
    documents: 3,
  },
  {
    id: "tz",
    name: "Tanzania",
    region: "Africa",
    subRegion: "East Africa",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Under review",
    policyName: "National Youth Policy 2007 (review ongoing since)",
    institution:
      "Ministry responsible for youth; National Youth Council (statutory, General Assembly structure)",
    participationMechanisms: [
      "National Youth Council structures under the Youth Council Act",
      "Youth wings in parliament via special-seats tradition (under review)",
    ],
    politicalRepresentation:
      "Youth representation draws on the special-seats tradition; the exact current design remains documented only through the National Youth Policy 2007, which has been under review for 19 years.",
    documents: 2,
  },
  {
    id: "et",
    name: "Ethiopia",
    region: "Africa",
    subRegion: "East Africa",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Under review",
    policyName:
      "National Youth Policy 2004 (with Youth Development Package, 2017) — revision under way",
    institution:
      "Ministry of Women and Social Affairs; Ethiopian Youth Council (launched 2019)",
    participationMechanisms: [
      "Ethiopian Youth Council — national platform launched 2019",
      "Regional and woreda youth councils",
      "Youth Development Package delivery programmes",
    ],
    politicalRepresentation:
      "No reserved youth seats; youth participation documented through council structures. Record remains partial: the revision's scope is not yet published in citable form.",
    documents: 2,
  },
  {
    id: "sn",
    name: "Senegal",
    region: "Africa",
    subRegion: "West Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Under consultation",
    policyName:
      "Politique Nationale de la Jeunesse (new PNJ in finalisation, 2026)",
    institution:
      "Ministry of Youth, Sports and Culture; Conseil Consultatif des Jeunes (CCJS)",
    participationMechanisms: [
      "Conseil Consultatif des Jeunes du Sénégal (CCJS, décret 2025-1962) replacing the legacy CNJS",
      "National youth consultations for the new PNJ (launched 2024)",
      "Semaine Nationale de la Jeunesse policy panels",
      "Communal youth councils (démembrements of the national council)",
    ],
    politicalRepresentation:
      "No reserved youth seats; representation through consultative councils. The February 2026 Council of Ministers instructed the executive to finalise the new national youth policy.",
    documents: 2,
  },
  {
    id: "eg",
    name: "Egypt",
    region: "Africa",
    subRegion: "North Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Under review",
    policyName:
      "National Youth Strategy lineage (2009–2014, successor generations) — successor in preparation",
    institution:
      "Ministry of Youth and Sports; National Council for Youth (institutional predecessor)",
    participationMechanisms: [
      "World Youth Forum convening (Sharm El-Sheikh editions)",
      "Presidential Leadership Programme intake",
      "Ministry of Youth and Sports youth city network",
    ],
    politicalRepresentation:
      "No reserved youth seats; a 25-year minimum age applies to parliamentary candidacy. Participation documented through convening and training platforms.",
    documents: 2,
  },
  {
    id: "cm",
    name: "Cameroon",
    region: "Africa",
    subRegion: "Central Africa",
    availability: "partial",
    quality: "source-unavailable",
    lastUpdated: "September 2026",
    policyStatus: "Under review",
    policyName: "National youth policy framework (record under verification)",
    institution:
      "Ministry of Youth Affairs and Civic Education (MINJES); Conseil National de la Jeunesse (CNJC)",
    participationMechanisms: [
      "Cameroon National Youth Council (CNJC) congresses",
      "National Youth Week (Semaine de la Jeunesse) convening",
    ],
    politicalRepresentation: undefined,
    documents: 2,
  },
  {
    id: "dz",
    name: "Algeria",
    region: "Africa",
    subRegion: "North Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Under review",
    policyName: "Plan national de la jeunesse 2020–2024 (successor in preparation)",
    institution:
      "Ministry of Youth and Sports (MJS); Conseil Supérieur de la Jeunesse (established 2023)",
    participationMechanisms: [
      "Conseil Supérieur de la Jeunesse — presidentially-backed youth council (2023)",
      "National youth plan commission (2020–2024) and sector forums",
      "ANADE (ex-ANSEJ) youth enterprise support schemes",
      "African Youth Forum hosting (4th edition, Algiers)",
    ],
    politicalRepresentation:
      "No reserved youth seats; the Superior Council of Youth provides a consultative channel between young people and the presidency.",
    documents: 2,
  },
  {
    id: "ao",
    name: "Angola",
    region: "Africa",
    subRegion: "Central Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName:
      "Política Nacional da Juventude (Presidential Decree 273/19)",
    institution:
      "Ministério da Juventude e Desportos (MINJUD); Conselho Nacional da Juventude",
    participationMechanisms: [
      "Plano de Desenvolvimento da Juventude 2025–2027 — approved March 2025 after an unprecedented national youth consultation",
      "Conselho Nacional da Juventude as the state's strategic youth partner",
      "Provincial youth development committees",
    ],
    politicalRepresentation:
      "No reserved youth seats; the Youth Development Plan embeds youth participation in implementation teams across provinces.",
    documents: 3,
  },
  {
    id: "bj",
    name: "Benin",
    region: "Africa",
    subRegion: "West Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "Politique Nationale de la Jeunesse 2016–2025",
    institution:
      "Ministry responsible for solidarity and youth development",
    participationMechanisms: [
      "PNJ 2016–2025 framework covering youth aged 15–35 (adolescents 10–14 noted)",
      "Youth consultative frameworks under the PNJ action plan",
    ],
    politicalRepresentation:
      "No reserved youth seats; participation through the PNJ's consultative structures and the general franchise.",
    documents: 1,
  },
  {
    id: "bw",
    name: "Botswana",
    region: "Africa",
    subRegion: "Southern Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Under review",
    policyName:
      "Revised National Youth Policy 2010 (2025–2035 framework in development)",
    institution:
      "Ministry of Youth, Gender, Sport and Culture; Botswana National Youth Council (BNYC)",
    participationMechanisms: [
      "Botswana National Youth Council structures — revitalisation under way",
      "Tirelo Sechaba national service programme for unemployed youth",
      "Youth Development Fund (transfer to a statutory Youth Development Act announced)",
    ],
    politicalRepresentation:
      "No reserved youth seats; Nominating Advisory Councils and the BNYC carry youth voice into state structures.",
    documents: 2,
  },
  {
    id: "bf",
    name: "Burkina Faso",
    region: "Africa",
    subRegion: "West Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Under review",
    policyName:
      "Politique Nationale de la Jeunesse (PNJ 2008; PNJ-BF 2015–2024) — successor pending",
    institution:
      "Ministry responsible for youth and vocational training; Conseil National de la Jeunesse du Burkina Faso",
    participationMechanisms: [
      "Conseil National de la Jeunesse du Burkina Faso (CNJ-BF)",
      "PNJ operational action plans (PAO) with seven youth target categories",
      "Youth employment funds (fonds d'emploi)",
    ],
    politicalRepresentation:
      "No reserved youth seats; transitional authorities renewed youth consultation commitments in 2024–2026.",
    documents: 2,
  },
  {
    id: "bi",
    name: "Burundi",
    region: "Africa",
    subRegion: "East Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "Stratégie Nationale de la Jeunesse (validated 2023)",
    institution:
      "Ministry of Youth, Sports and Culture; Conseil National de la Jeunesse Burundaise (CNJB)",
    participationMechanisms: [
      "Conseil National de la Jeunesse Burundaise (elected congress, 2022) — operating without a statutory framework, itself documented",
      "National Youth Strategy validation process (2023, UNDP-supported)",
      "Provincial youth council structures",
    ],
    politicalRepresentation:
      "No reserved youth seats; representation through council structures and party youth leagues. The CNJB's missing legal basis is itself a recorded finding.",
    documents: 2,
  },
  {
    id: "cv",
    name: "Cabo Verde",
    region: "Africa",
    subRegion: "West Africa",
    availability: "unavailable",
  },
  {
    id: "cf",
    name: "Central African Republic",
    region: "Africa",
    subRegion: "Central Africa",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyName: "National youth policy framework (record under verification)",
    institution:
      "Ministry responsible for youth; Conseil National de la Jeunesse Centrafricaine",
    participationMechanisms: [
      "Conseil National de la Jeunesse Centrafricaine (CNJ) representation",
      "Youth houses network — 18 centres supported by the Bêkou Fund peacebuilding programme",
    ],
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "td",
    name: "Chad",
    region: "Africa",
    subRegion: "Central Africa",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyName: "National youth policy framework (record under verification)",
    institution:
      "Ministry of Youth and Sports; Conseil National de la Jeunesse du Tchad (CNJT)",
    participationMechanisms: [
      "Conseil National de la Jeunesse du Tchad — 5th ordinary congress convened with ministry support",
      "Provincial youth sensitisation tours (Logone Occidental, Mandoul)",
    ],
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "km",
    name: "Comoros",
    region: "Africa",
    subRegion: "East Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Under review",
    policyName: "National Youth Policy 2017 (update process under way)",
    institution: "Ministry responsible for youth, Union of the Comoros",
    participationMechanisms: [
      "NYP update process supported through the EU-funded Shawiri project (ECES, 2025)",
      "Island-level youth associations",
    ],
    politicalRepresentation:
      "No reserved youth seats; participation documented through the NYP update consultations.",
    documents: 1,
  },
  {
    id: "cg",
    name: "Congo",
    region: "Africa",
    subRegion: "Central Africa",
    availability: "partial",
    quality: "source-unavailable",
    lastUpdated: "September 2026",
    policyName: "National youth policy framework (record under verification)",
    institution:
      "Ministry responsible for youth and civic education; Conseil National de la Jeunesse (CNJ, Brazzaville)",
    participationMechanisms: [
      "Conseil National de la Jeunesse coordination of youth associations",
    ],
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "cd",
    name: "DR Congo",
    region: "Africa",
    subRegion: "Central Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "Politique Nationale de la Jeunesse (2009)",
    institution:
      "Ministry of Youth and Sports (reset through the new youth ministry); Conseil National de la Jeunesse (CNJ)",
    participationMechanisms: [
      "Conseil National de la Jeunesse — new bureau installed September 2025",
      "UNSCR 2250 national technical secretariat (UNFPA-supported)",
      "Youth electoral participation programmes around the 2023 cycle",
    ],
    politicalRepresentation:
      "No reserved youth seats; youth parliamentarians sit through the general franchise. The CNJ is the state-recognised coordination body.",
    documents: 2,
  },
  {
    id: "ci",
    name: "Côte d'Ivoire",
    region: "Africa",
    subRegion: "West Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Expired",
    policyName:
      "Politique Nationale de la Jeunesse 2016–2020 (expired; Programme Jeunesse du Gouvernement 2026–2030 in delivery)",
    institution:
      "Ministère de la Promotion de la Jeunesse, de l'Insertion professionnelle et du Service civique (MPJIPSC)",
    participationMechanisms: [
      "Conseil National de la Jeunesse de Côte d'Ivoire (CNJCI, décret 2012-989)",
      "Service Civique National volunteering",
      "Agence Emploi Jeunes (AEJ) placement agency",
      "Programme Jeunesse du Gouvernement 2026–2030 (PJGOUV)",
    ],
    politicalRepresentation:
      "No reserved youth seats; representation through the CNJCI and appointed consultative structures.",
    documents: 2,
  },
  {
    id: "dj",
    name: "Djibouti",
    region: "Africa",
    subRegion: "East Africa",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyName: "National youth framework (record under verification)",
    institution: "Ministry of Youth and Culture",
    participationMechanisms: [
      "Ministry of Youth and Culture competitions and programmes for youth 18–35",
      "National Youth Council partnership events",
    ],
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "gq",
    name: "Equatorial Guinea",
    region: "Africa",
    subRegion: "Central Africa",
    availability: "unavailable",
  },
  {
    id: "er",
    name: "Eritrea",
    region: "Africa",
    subRegion: "East Africa",
    availability: "partial",
    quality: "source-unavailable",
    lastUpdated: "September 2026",
    policyName: "No national youth policy framework verified",
    institution: "National Union of Eritrean Youth and Students (NUEYS)",
    participationMechanisms: [
      "NUEYS — the primary national youth organisation (non-state union)",
      "National service shapes the youth cohort; the Lab records no civilian participation mechanism",
    ],
    politicalRepresentation:
      "No multiparty electoral system; the Lab records this as a structural constraint rather than a participation design.",
    documents: 1,
  },
  {
    id: "sz",
    name: "Eswatini",
    region: "Africa",
    subRegion: "Southern Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName: "National Youth Policy 2020",
    institution:
      "Ministry of Sports, Culture and Youth Affairs; Eswatini National Youth Council (ENYC)",
    participationMechanisms: [
      "Eswatini National Youth Council programmes",
      "Youth Enterprise Revolving Fund — 90 loans (E3.88m) in the 2024/25 reporting year",
      "Youth Bill stakeholder consultations",
    ],
    politicalRepresentation:
      "No reserved youth seats in the parliamentary system; representation via the ENYC and Tinkhundla consultative structures.",
    documents: 2,
  },
  {
    id: "ga",
    name: "Gabon",
    region: "Africa",
    subRegion: "Central Africa",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyName: "National youth policy framework (record under verification)",
    institution:
      "Ministry of Youth and Sports; Conseil National de la Jeunesse du Gabon (CNJG, relaunch 2026)",
    participationMechanisms: [
      "CNJG normalisation committee installed 2026 to rebuild the national council",
      "UN Youth Advisory Committee (CCJ) to the UN country team",
      "Provincial committee build-out for youth association coordination",
    ],
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "gm",
    name: "Gambia",
    region: "Africa",
    subRegion: "West Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName: "National Youth Policy 2019–2028",
    institution:
      "Ministry of Youth and Sports; National Youth Council of The Gambia; National Youth Service Scheme (NYSS)",
    participationMechanisms: [
      "National Youth Council regional popularisation programmes",
      "National Youth Service Scheme — skills and entrepreneurship pipeline",
      "Cabinet sub-committee on youth chaired by the Minister of Youth and Sports",
    ],
    politicalRepresentation:
      "No reserved youth seats; the NYC's statutory consultative role under the 2019–2028 policy anchors youth voice.",
    documents: 2,
  },
  {
    id: "gn",
    name: "Guinea",
    region: "Africa",
    subRegion: "West Africa",
    availability: "partial",
    quality: "source-unavailable",
    lastUpdated: "September 2026",
    policyName: "National youth policy framework (record under verification)",
    institution:
      "Ministry responsible for youth; National Youth Council of Guinea",
    participationMechanisms: [
      "National Youth Council representation in consultative events",
    ],
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "gw",
    name: "Guinea-Bissau",
    region: "Africa",
    subRegion: "West Africa",
    availability: "unavailable",
  },
  {
    id: "ls",
    name: "Lesotho",
    region: "Africa",
    subRegion: "Southern Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "Lesotho National Youth Policy 2017–2030",
    institution:
      "Ministry of Gender, Youth and Social Development",
    participationMechanisms: [
      "National Volunteer Corps — youth service platform launched with an online application system",
      "District youth resource centres",
      "Youth in policy dialogues (UNICEF-supported consultations)",
    ],
    politicalRepresentation:
      "No reserved youth seats; participation through the ministry's youth division and consultative processes.",
    documents: 2,
  },
  {
    id: "lr",
    name: "Liberia",
    region: "Africa",
    subRegion: "West Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "National Youth Policy and Costed Action Plan 2025–2029",
    institution: "Ministry of Youth and Sports",
    participationMechanisms: [
      "NYP 2025–2029 launch (October 2025) with a costed implementation plan",
      "Regional youth dialogues taking the policy to the counties (2026)",
      "Accreditation database of registered youth organisations",
      "Digital youth hubs commitment under the Open Government Partnership",
    ],
    politicalRepresentation:
      "No reserved youth seats; representation through the general franchise and the ministry's accredited youth structures.",
    documents: 2,
  },
  {
    id: "ly",
    name: "Libya",
    region: "Africa",
    subRegion: "North Africa",
    availability: "unavailable",
  },
  {
    id: "mg",
    name: "Madagascar",
    region: "Africa",
    subRegion: "Southern Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Under review",
    policyName:
      "Loi n° 2004-028 portant Politique Nationale de la Jeunesse (amended 2015; réactualisation under way 2026)",
    institution: "Ministry of Youth and Sports",
    participationMechanisms: [
      "Statutory youth policy (Loi 2004-028) — one of the few legislated PNJs",
      "Observatoire de la Jeunesse monitoring initiative",
      "UNDP/UNICEF-supported PNJ update consultations (2026)",
    ],
    politicalRepresentation:
      "No reserved youth seats; the law's implementation is coordinated through the ministry's youth directorates.",
    documents: 2,
  },
  {
    id: "mw",
    name: "Malawi",
    region: "Africa",
    subRegion: "Southern Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName: "National Youth Policy 2023–2028",
    institution:
      "Ministry of Youth, Sports and Culture; National Youth Council of Malawi (NYCOM)",
    participationMechanisms: [
      "National Youth Council of Malawi coordination of youth programmes",
      "National Youth Service engagement framework",
      "Malawi National Youth Summit (2026 edition gathered 1,200+ young people)",
    ],
    politicalRepresentation:
      "No reserved youth seats; representation through NYCOM structures and the general franchise.",
    documents: 2,
  },
  {
    id: "ml",
    name: "Mali",
    region: "Africa",
    subRegion: "West Africa",
    availability: "partial",
    quality: "source-unavailable",
    lastUpdated: "September 2026",
    policyName: "National youth policy framework (record under verification)",
    institution: "Ministry responsible for youth (portfolio reallocated across successive governments)",
    participationMechanisms: undefined,
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "mr",
    name: "Mauritania",
    region: "Africa",
    subRegion: "West Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyName: "National youth framework (record under verification)",
    institution:
      "Ministry responsible for youth; Conseil National de la Jeunesse (CNJ) — a budgeted state body (budget line 85)",
    participationMechanisms: [
      "Conseil National de la Jeunesse — network of ~14,000 registered youth organisations and deconcentrated structures",
      "National youth database preparation by the youth ministry",
      "Election-period youth sensitisation campaigns (2023–2024)",
    ],
    politicalRepresentation:
      "No reserved youth seats; the CNJ operates as the institutional channel between youth organisations and the state.",
    documents: 1,
  },
  {
    id: "mu",
    name: "Mauritius",
    region: "Africa",
    subRegion: "Southern Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName: "National Youth Policy 2016–2030",
    institution:
      "Ministry of Youth Empowerment, Sports and Recreation; National Youth Council (Mauritius)",
    participationMechanisms: [
      "National Youth Council youth-club network",
      "Youth centres and regional youth committees",
      "Youth empowerment and entrepreneurship schemes (Rs 7.5m+ annual policy allocation)",
    ],
    politicalRepresentation:
      "No reserved youth seats; representation through the Westminster franchise and the NYC's consultative role.",
    documents: 2,
  },
  {
    id: "ma",
    name: "Morocco",
    region: "Africa",
    subRegion: "North Africa",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyName:
      "Sectoral youth programmes (no unified national youth framework verified)",
    institution:
      "Ministry of Youth, Culture and Communication (MYCCA)",
    participationMechanisms: [
      "Youth houses (maisons de jeunes) network — the historical participation infrastructure",
      "Ministry sectoral programmes and regional youth initiatives",
      "PULSE-ART participatory culture framework (regional equity through decentralisation)",
    ],
    politicalRepresentation: undefined,
    documents: 2,
  },
  {
    id: "mz",
    name: "Mozambique",
    region: "Africa",
    subRegion: "Southern Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "Política Nacional da Juventude (2013)",
    institution:
      "Ministry of Youth and Sports; Conselho Nacional da Juventude (CNJ, Decreto 19/2016)",
    participationMechanisms: [
      "Conselho Nacional da Juventude — platform of youth associations with statutory regulation (Decreto 19/2016)",
      "Portal da Juventude — government youth information platform",
      "Provincial youth councils (e.g. Maputo City Youth Council)",
    ],
    politicalRepresentation:
      "No reserved youth seats; representation through the CNJ and the governing party's youth league. The CNJ signed the inclusive national dialogue memorandum (COTE).",
    documents: 2,
  },
  {
    id: "na",
    name: "Namibia",
    region: "Africa",
    subRegion: "Southern Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName:
      "National Youth Policy III 2020–2030 (third revision)",
    institution:
      "Ministry of Sport, Youth and National Service (MSYNS); National Youth Council of Namibia (Act 3 of 2009); National Youth Service (Act 6 of 2005)",
    participationMechanisms: [
      "National Youth Council structures under its own statute",
      "National Youth Service — skills, service and settlement programmes",
      "NYP III mainstreaming of youth development across the national agenda",
    ],
    politicalRepresentation:
      "No reserved youth seats; representation via council structures. Both the NYC and NYS rest on dedicated acts of parliament — the region's most statute-dense design.",
    documents: 3,
  },
  {
    id: "ne",
    name: "Niger",
    region: "Africa",
    subRegion: "West Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName:
      "Politique Nationale de la Jeunesse 2016–2020 (revised 2022)",
    institution:
      "Ministry of Youth and Sports; Conseil National de la Jeunesse du Niger (CNJ)",
    participationMechanisms: [
      "Conseil National de la Jeunesse du Niger convening and advocacy",
      "PNJ action plan and annual statistical yearbook on youth and sport",
    ],
    politicalRepresentation:
      "No reserved youth seats; the CNJ carries youth voice under the current transitional authorities.",
    documents: 2,
  },
  {
    id: "st",
    name: "São Tomé & Príncipe",
    region: "Africa",
    subRegion: "Central Africa",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyName: "National youth framework (record under verification)",
    institution:
      "Ministry of Youth and Sport; Conselho Nacional da Juventude (CNJ-STP)",
    participationMechanisms: [
      "Conselho Nacional da Juventude — the national youth representative platform",
      "“Juventude com Futuro” employability project (2026)",
    ],
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "sc",
    name: "Seychelles",
    region: "Africa",
    subRegion: "East Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "National Youth Policy (Seychelles)",
    institution:
      "Ministry of Youth, Sports and Family; Seychelles National Youth Council (SNYC)",
    participationMechanisms: [
      "Seychelles National Youth Council — registration for ages 13–30",
      "National youth awards and leadership programmes",
      "Youth and sports policy coordination capacity build-out (2026)",
    ],
    politicalRepresentation:
      "No reserved youth seats; representation through the SNYC and the general franchise.",
    documents: 1,
  },
  {
    id: "sl",
    name: "Sierra Leone",
    region: "Africa",
    subRegion: "West Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "September 2026",
    policyStatus: "Under review",
    policyName: "National Youth Policy 2020–2030 (review launched 2026)",
    institution:
      "Ministry of Youth Affairs; National Youth Commission (NAYCOM Act 2009)",
    participationMechanisms: [
      "NAYCOM statutory commission driving the 2026–2030 development agenda",
      "National Youth Policy review with parliament (2026)",
      "National Youth Service framework development",
    ],
    politicalRepresentation:
      "No reserved youth seats; NAYCOM's statutory mandate anchors youth voice. Youth define 15–35 under the 2009 Act.",
    documents: 2,
  },
  {
    id: "so",
    name: "Somalia",
    region: "Africa",
    subRegion: "East Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "Somali National Youth Policy 2023–2030",
    institution:
      "Ministry of Youth and Sports (Federal Government); Somalia National Youth Council (interim appointed)",
    participationMechanisms: [
      "Ten-pillar National Youth Policy (cabinet approval May 2023)",
      "Somalia National Youth Council — interim committee appointed for a two-year term",
      "Youth participation windows in peacebuilding (per the policy's peace pillar)",
    ],
    politicalRepresentation:
      "No direct elections; the 4.5 clan-power-sharing formula allocates parliamentary seats by clan, not age. Youth voice runs through the SNYC and ministry programmes.",
    documents: 2,
  },
  {
    id: "ss",
    name: "South Sudan",
    region: "Africa",
    subRegion: "East Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName:
      "National Youth Development Policy 2024 (parliamentary passage 2025)",
    institution: "Ministry of Youth and Sports",
    participationMechanisms: [
      "NYP Review Task Force stakeholder process (2024)",
      "Council of Ministers approval (May 2024) and parliamentary passage (October 2025)",
      "Proposed youth budget earmark under public discussion",
    ],
    politicalRepresentation:
      "The Revitalised Agreement reserves seats for other groups; youth representation runs through the ministry and organised youth associations rather than a dedicated quota.",
    documents: 2,
  },
  {
    id: "sd",
    name: "Sudan",
    region: "Africa",
    subRegion: "East Africa",
    availability: "unavailable",
  },
  {
    id: "tg",
    name: "Togo",
    region: "Africa",
    subRegion: "West Africa",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyName: "National youth framework (successor PNJ in preparation)",
    institution:
      "Ministry responsible for youth; National Youth Council of Togo (statutory, 2023 instruments)",
    participationMechanisms: [
      "National Youth Council — statutory, apolitical concertation institution (2023 journal officiel)",
      "Government five-year youth programme window (2020–2025)",
    ],
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "tn",
    name: "Tunisia",
    region: "Africa",
    subRegion: "North Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName:
      "Stratégie Nationale Intégrée de la Jeunesse (SNIJ)",
    institution: "Ministry of Youth and Sports",
    participationMechanisms: [
      "Youth centres (maisons de jeunes) network feeding national youth policy",
      "SNIJ integrated strategy framework (OECD-documented)",
      "Mediterranean youth programme participation",
    ],
    politicalRepresentation:
      "No reserved youth seats; post-2011 youth participation remains channelled through the ministry and civil society. The Lab tracks documented co-optation critiques as record context.",
    documents: 2,
  },
  {
    id: "zm",
    name: "Zambia",
    region: "Africa",
    subRegion: "Southern Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "National Youth Policy 2024 (builds on the 2015 NYP)",
    institution:
      "Ministry of Youth, Sport and Arts; National Youth Development Council (NYDC)",
    participationMechanisms: [
      "National Youth Development Council — five-year youth empowerment partnership",
      "2024 NYP implementation framework and action plans",
      "Provincial youth development coordination",
    ],
    politicalRepresentation:
      "No reserved youth seats; the 2016 constitutional amendments lowered presidential and parliamentary candidacy ages without reserving seats.",
    documents: 2,
  },
  {
    id: "zw",
    name: "Zimbabwe",
    region: "Africa",
    subRegion: "Southern Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName:
      "National Youth Policy 2020–2025; National Youth Empowerment Strategy 2026–2030 (launched October 2025)",
    institution:
      "Ministry of Youth Empowerment, Development and Vocational Training (est. September 2023); Empower Bank",
    participationMechanisms: [
      "Empower Bank — youth-targeted affordable loans",
      "National Youth Service programme",
      "National Youth Empowerment Strategy 2026–2030 launch roadmap",
      "District youth officers across provinces",
    ],
    politicalRepresentation:
      "No reserved youth seats; youth quotas operate inside party candidate lists rather than the constitution.",
    documents: 3,
  },
];

/* Comparison-region records — the world map's story. */
export const GLOBAL_COUNTRIES: CountryRecord[] = [
  {
    id: "de",
    name: "Germany",
    region: "Europe",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName: "Jugendstrategie der Bundesregierung (Federal Youth Strategy)",
    institution:
      "Bundesministerium für Bildung, Familie, Senioren, Frauen und Jugend (BMBFSFJ)",
    participationMechanisms: [
      "Jugendstrategie co-created with young people (Open Government Partnership commitment)",
      "Kinder- und Jugendplan — the central federal funding instrument (€233m in 2023)",
      "Länder-level youth strategies alongside the federal layer",
    ],
    politicalRepresentation:
      "No reserved youth seats; the Jugendstrategie embeds youth participation standards across federal ministries.",
    documents: 2,
  },
  {
    id: "fr",
    name: "France",
    region: "Europe",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "Youth policy framework (record under verification)",
    institution:
      "Ministry of National Education and Youth; Interministerial Delegation for Youth",
    participationMechanisms: [
      "Service National Universel (SNU) scheme",
      "Youth consultative bodies (CNAJEP and regional councils)",
    ],
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "us",
    name: "United States",
    region: "North America",
    availability: "partial",
    quality: "source-unavailable",
    lastUpdated: "September 2026",
    policyStatus: "Under review",
    policyName: "No single national youth policy framework",
    institution: "Fragmented federal programming across agencies",
    documents: 1,
  },
  {
    id: "br",
    name: "Brazil",
    region: "Latin America & Caribbean",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName:
      "Política Nacional de Juventude & Estatuto da Juventude (Lei 12.795/2013)",
    institution:
      "Secretaria Nacional de Juventude (SNJ); Conselho Nacional de Juventude (CONJUVE)",
    participationMechanisms: [
      "Estatuto da Juventude — statutory youth rights framework",
      "CONJUVE — national youth council with civil-society seats",
      "SNJ coordination of the national youth policy",
    ],
    politicalRepresentation:
      "No reserved youth seats; a statutory 21-year minimum age applies to federal office. Youth rights rest in the Estatuto rather than electoral design.",
    documents: 2,
  },
  {
    id: "in",
    name: "India",
    region: "Asia",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName: "National Youth Policy 2025 (successor to NYP 2021)",
    institution:
      "Ministry of Youth Affairs and Sports; Mera Yuva Bharat (MY Bharat) platform; Nehru Yuva Kendra Sangathan",
    participationMechanisms: [
      "MY Bharat national volunteering and leadership platform",
      "NYKS youth-club network across districts",
      "National Youth Festival convening",
    ],
    politicalRepresentation:
      "No reserved youth seats; a 25-year minimum age applies to the Lok Sabha. Youth definitions moved 13–35 (NYP 2014) to 15–29 (NYP 2021 lineage).",
    documents: 2,
  },
  {
    id: "au",
    name: "Australia",
    region: "Oceania",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "National youth engagement framework (record under verification)",
    institution: "Office for Youth",
    participationMechanisms: [
      "Office for Youth coordination across the Commonwealth",
      "State-level youth affairs arrangements",
    ],
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "jp",
    name: "Japan",
    region: "Asia",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName:
      "Basic Act on Children's Policy (2023) with the White Paper on Youth lineage",
    institution:
      "Children and Families Agency (Cabinet Office, established April 2023)",
    participationMechanisms: [
      "Children and Families Agency as the cross-government command post",
      "National children's policy council structures under the Basic Act",
    ],
    politicalRepresentation:
      "No reserved youth seats; a statutory 25-year minimum age applies to Diet candidacy.",
    documents: 1,
  },
  {
    id: "gb",
    name: "United Kingdom",
    region: "Europe",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "National Youth Strategy “Youth Matters” (published December 2025)",
    institution:
      "Department for Culture, Media and Sport (DCMS); National Youth Agency (NYA)",
    participationMechanisms: [
      "Strategy co-produced with 14,000+ young people across England",
      "Young Future Hubs bringing services together locally",
      "Million Hours Fund for youth work provision",
    ],
    politicalRepresentation:
      "No reserved youth seats; devolved nations run their own youth strategies. The UK record covers England's national strategy only.",
    documents: 2,
  },
  {
    id: "ca",
    name: "Canada",
    region: "North America",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName: "Canada's Youth Policy (launched 2019)",
    institution:
      "Employment and Social Development Canada; Prime Minister's Youth Council",
    participationMechanisms: [
      "Prime Minister's Youth Council advisory model",
      "State of Youth Report cycles (2021; second edition 2025)",
      "Youth Policy Forum and national dialogues",
    ],
    politicalRepresentation:
      "No reserved youth seats; an 18-year voting age applies federally. The policy is explicitly “created for youth, by youth”.",
    documents: 2,
  },
  {
    id: "mx",
    name: "Mexico",
    region: "North America",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "National youth strategy (OECD Youth Policy Toolkit case, 2024)",
    institution: "Instituto Mexicano de la Juventud (INAJUVE)",
    participationMechanisms: ["INAJUVE programme delivery and youth consultation"],
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "ar",
    name: "Argentina",
    region: "Latin America & Caribbean",
    availability: "unavailable",
  },
  {
    id: "co",
    name: "Colombia",
    region: "Latin America & Caribbean",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "Ley Estatutaria de Juventudes (2020)",
    institution:
      "Consejería Presidencial para la Juventud; Sistema Nacional de Juventudes",
    participationMechanisms: [
      "Sistema Nacional de Juventudes statutory participation system",
      "Territorial youth councils (consejos territoriales de juventud)",
    ],
    politicalRepresentation:
      "No reserved congressional youth seats; the youth statute builds a parallel participation system with territorial councils.",
    documents: 1,
  },
  {
    id: "id",
    name: "Indonesia",
    region: "Asia",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName: "Undang-Undang Kepemudaan (Youth Law No. 40/2009)",
    institution:
      "Kementerian Pemuda dan Olahraga (Ministry of Youth and Sports)",
    participationMechanisms: [
      "Youth organisation empowerment programmes under the Youth Law",
      "National youth scouting and achievement platforms",
    ],
    politicalRepresentation:
      "No reserved youth seats; a 21-year minimum age applies to the DPR.",
    documents: 1,
  },
  {
    id: "nz",
    name: "New Zealand",
    region: "Oceania",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName: "Child and Youth Strategy 2024–27",
    institution:
      "Ministry of Social Development; Ministry of Youth Development (MYD)",
    participationMechanisms: [
      "Youth Plan: Voice, Leadership, Action (MYD)",
      "Youth advisory groups feeding the strategy",
      "Oranga Tamariki Action Plan for young people with the greatest needs",
    ],
    politicalRepresentation:
      "No reserved youth seats; Māori and general electorates apply. The strategy commits to hearing rangatahi voices in government decisions.",
    documents: 1,
  },
];

export const ALL_COUNTRY_RECORDS = [...COUNTRIES, ...GLOBAL_COUNTRIES];

export const RECORD_BY_ID = new Map(ALL_COUNTRY_RECORDS.map((c) => [c.id, c]));

export const REGION_LIST: Region[] = [
  "Africa",
  "Europe",
  "Asia",
  "North America",
  "Latin America & Caribbean",
  "Oceania",
];

/** Regions shown as pinned labels on the world map. */
export const WORLD_PINS: { region: Region; label: string; note: string }[] = [
  { region: "Africa", label: "Africa", note: "Primary coverage" },
  { region: "Europe", label: "Europe", note: "Comparison set" },
  { region: "Asia", label: "Asia", note: "Comparison set" },
  { region: "North America", label: "North America", note: "Comparison set" },
  { region: "Latin America & Caribbean", label: "Latin America", note: "Comparison set" },
  { region: "Oceania", label: "Oceania", note: "Comparison set" },
];

export const COVERAGE = {
  covered: COUNTRIES.filter((c) => c.availability === "covered").length,
  partial: COUNTRIES.filter((c) => c.availability === "partial").length,
  totalAfrica: AFRICA_IDS.size,
};
